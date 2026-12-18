import { Injectable, signal, inject, NgZone } from '@angular/core';
import { Router } from '@angular/router';

export interface Toast { id: number; title: string; msg: string; out: boolean; }

/** Motion, menu, search, toasts and the gold curtain used between pages. */
@Injectable({ providedIn: 'root' })
export class UiService {
  private router = inject(Router);
  private zone = inject(NgZone);

  readonly menuOpen = signal(false);
  readonly searchOpen = signal(false);
  readonly curtain = signal(false);
  readonly toasts = signal<Toast[]>([]);
  readonly loaded = signal(false);

  readonly reduced = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  readonly finePointer = typeof matchMedia !== 'undefined' && matchMedia('(hover: hover) and (pointer: fine)').matches;
  private tid = 0;

  toast(title: string, msg = '') {
    const id = ++this.tid;
    this.toasts.update((l) => [...l.slice(-3), { id, title, msg, out: false }]);
    setTimeout(() => this.toasts.update((l) => l.map((t) => (t.id === id ? { ...t, out: true } : t))), 3600);
    setTimeout(() => this.toasts.update((l) => l.filter((t) => t.id !== id)), 4100);
  }

  /** Navigate with the gold curtain wipe (skipped for reduced motion). */
  go(commands: any[], extras?: any) {
    this.menuOpen.set(false); this.searchOpen.set(false);
    if (this.reduced) { this.router.navigate(commands, extras); return; }
    this.curtain.set(true);
    setTimeout(() => {
      this.router.navigate(commands, extras).then(() => {
        if (!extras?.fragment) window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
        setTimeout(() => this.curtain.set(false), 80);
      });
    }, 260);
  }

  scrollToId(id: string) {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: this.reduced ? 'auto' : 'smooth', block: 'start' });
  }
}
