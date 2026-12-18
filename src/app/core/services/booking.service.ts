import { Injectable, signal } from '@angular/core';
import { DOLA } from '../data/catalog';

export interface Staff { id: string; name: string; areas: string[]; verified: boolean; female: boolean; }
export interface BookingRec {
  id: string; created: string; service: 'home' | 'existing' | 'outlet'; staffId: string | null; date: string; slot: string; area: string;
  name: string; phoneMasked: string; summary: string; total: number; advance: number; status: string;
}

/** Demo roster. Home visits are only ever assigned to verified female staff who cover the customer's area. */
export const STAFF: Staff[] = [
  { id: 'ST-01', name: 'Rima A.', areas: ['Gulshan', 'Banani', 'Baridhara', 'Bashundhara'], verified: true, female: true },
  { id: 'ST-02', name: 'Sabina K.', areas: ['Uttara', 'Bashundhara', 'Baridhara'], verified: true, female: true },
  { id: 'ST-03', name: 'Nasrin H.', areas: ['Dhanmondi', 'Mohammadpur', 'Mirpur'], verified: true, female: true },
  { id: 'ST-04', name: 'Mitu D.', areas: ['Gulshan', 'Uttara', 'Dhanmondi', 'Mirpur'], verified: false, female: true }
];
const OUTLET_CAPACITY = 2;
const KEY = 'dola-ng-bookings-v1';
const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const dateISO = (plus: number) => { const d = new Date(); d.setDate(d.getDate() + plus); return iso(d); };

@Injectable({ providedIn: 'root' })
export class BookingService {
  readonly bookings = signal<BookingRec[]>([]);
  constructor() {
    try { const s = JSON.parse(localStorage.getItem(KEY) || 'null'); if (Array.isArray(s)) { this.bookings.set(s); return; } } catch { /* fresh */ }
    /* seed: tomorrow 10:00 Rima is taken (Gulshan has only one verified staff member → that slot is full) */
    this.bookings.set([
      this.seed('DF-BK-10031', 'home', 'ST-01', dateISO(1), DOLA.SLOTS[0], 'Gulshan'),
      this.seed('DF-BK-10032', 'home', 'ST-03', dateISO(1), DOLA.SLOTS[1], 'Dhanmondi'),
      this.seed('DF-BK-10033', 'outlet', null, dateISO(1), DOLA.SLOTS[2], 'Jamuna Future Park'),
      this.seed('DF-BK-10034', 'outlet', null, dateISO(1), DOLA.SLOTS[2], 'Jamuna Future Park')
    ]);
  }
  private seed(id: string, service: BookingRec['service'], staffId: string | null, date: string, slot: string, area: string): BookingRec {
    return { id, created: new Date().toISOString(), service, staffId, date, slot, area, name: 'Demo customer', phoneMasked: '017•••••21', summary: 'Seed booking', total: 0, advance: 0, status: 'Confirmed' };
  }
  private persist() { try { localStorage.setItem(KEY, JSON.stringify(this.bookings())); } catch { /* ignore */ } }

  /** Verified female staff who cover this area and have no booking in this slot. */
  freeStaff(date: string, slot: string, area: string): Staff[] {
    const taken = new Set(this.bookings().filter((b) => b.date === date && b.slot === slot && b.staffId && b.status !== 'Cancelled').map((b) => b.staffId));
    return STAFF.filter((s) => s.verified && s.female && s.areas.includes(area) && !taken.has(s.id));
  }
  outletLeft(date: string, slot: string) {
    return OUTLET_CAPACITY - this.bookings().filter((b) => b.service === 'outlet' && b.date === date && b.slot === slot && b.status !== 'Cancelled').length;
  }
  available(service: 'home' | 'existing' | 'outlet', date: string, slot: string, area: string) {
    if (service === 'home') return this.freeStaff(date, slot, area).length > 0;
    if (service === 'outlet') return this.outletLeft(date, slot) > 0;
    return true;
  }
  /** Re-checks availability at confirm time, then assigns. Returns null if the slot was taken meanwhile. */
  confirm(rec: Omit<BookingRec, 'id' | 'created' | 'staffId' | 'status'>): { rec: BookingRec; staff: Staff | null } | null {
    let staff: Staff | null = null;
    if (rec.service === 'home') { staff = this.freeStaff(rec.date, rec.slot, rec.area)[0] ?? null; if (!staff) return null; }
    else if (rec.service === 'outlet' && this.outletLeft(rec.date, rec.slot) <= 0) return null;
    const id = 'DF-BK-' + String(10000 + ((Date.now() / 1000) % 89999 | 0));
    const full: BookingRec = { ...rec, id, created: new Date().toISOString(), staffId: staff?.id ?? null, status: 'Confirmed' };
    this.bookings.update((b) => [...b, full]); this.persist();
    return { rec: full, staff };
  }
}
