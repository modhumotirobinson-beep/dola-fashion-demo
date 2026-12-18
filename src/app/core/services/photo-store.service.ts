import { Injectable, signal } from '@angular/core';

/** Demo-only gallery photo uploads. Pictures stay in THIS browser (IndexedDB) — nothing is sent to any server. */
@Injectable({ providedIn: 'root' })
export class PhotoStore {
  readonly urls = signal<Record<string, string>>({});
  private db: Promise<IDBDatabase | null>;
  constructor() {
    this.db = new Promise((res) => {
      try {
        const rq = indexedDB.open('dola-demo-photos', 1);
        rq.onupgradeneeded = () => rq.result.createObjectStore('p');
        rq.onsuccess = () => res(rq.result); rq.onerror = () => res(null);
      } catch { res(null); }
    });
    this.load();
  }
  key(pid: string, colour: string, view: string) { return `${pid}|${colour}|${view}`; }
  private async load() {
    const db = await this.db; if (!db) return;
    const tx = db.transaction('p', 'readonly'); const st = tx.objectStore('p');
    const keys = st.getAllKeys(); const vals = st.getAll();
    tx.oncomplete = () => {
      const m: Record<string, string> = {};
      (keys.result as string[]).forEach((k, i) => { m[k] = URL.createObjectURL(vals.result[i] as Blob); });
      this.urls.set(m);
    };
  }
  async save(key: string, file: Blob) {
    const db = await this.db;
    const url = URL.createObjectURL(file);
    this.urls.update((m) => ({ ...m, [key]: url }));
    if (db) { try { db.transaction('p', 'readwrite').objectStore('p').put(file, key); } catch { /* ignore */ } }
  }
  async remove(key: string) {
    const db = await this.db;
    this.urls.update((m) => { const c = { ...m }; delete c[key]; return c; });
    if (db) { try { db.transaction('p', 'readwrite').objectStore('p').delete(key); } catch { /* ignore */ } }
  }
}
