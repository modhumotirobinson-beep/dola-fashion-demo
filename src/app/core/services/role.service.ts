import { Injectable, inject, signal } from '@angular/core';
import { Router } from '@angular/router';

export type RoleId = 'guest' | 'customer' | 'admin' | 'manager' | 'sales' | 'tailor' | 'delivery' | 'rider';
export interface RoleDef { id: RoleId; label: string; home: string; portals: string[]; blurb: string; }

/** The 8 roles from the technical spec. In the live system the role comes from the JWT and every API call is checked on the server. */
export const ROLE_DEFS: RoleDef[] = [
  { id: 'guest', label: 'Guest', home: '/', portals: [], blurb: 'Browse and buy without an account.' },
  { id: 'customer', label: 'Customer', home: '/account', portals: ['account'], blurb: 'Orders, measurements, appointments, wishlist.' },
  { id: 'admin', label: 'Admin', home: '/admin', portals: ['admin', 'pos', 'account'], blurb: 'Full control of the business.' },
  { id: 'manager', label: 'Manager', home: '/admin', portals: ['admin', 'pos'], blurb: 'Operations, production, bookings, reports.' },
  { id: 'sales', label: 'Sales', home: '/pos', portals: ['pos'], blurb: 'Outlet point of sale and outlet measurement bookings.' },
  { id: 'tailor', label: 'Tailor / Measurement staff', home: '/staff', portals: ['staff'], blurb: 'Production tasks and home measurement visits.' },
  { id: 'delivery', label: 'Delivery', home: '/staff', portals: ['staff'], blurb: 'Packed parcels and dispatch.' },
  { id: 'rider', label: 'Rider', home: '/staff', portals: ['staff'], blurb: 'Last-mile delivery and cash on delivery.' }
];
const KEY = 'dola-ng-role-v1';

@Injectable({ providedIn: 'root' })
export class RoleService {
  private router = inject(Router);
  readonly role = signal<RoleId>(this.load());
  private load(): RoleId { try { const v = localStorage.getItem(KEY) as RoleId; if (ROLE_DEFS.some((r) => r.id === v)) return v; } catch { /* ignore */ } return 'guest'; }
  def() { return ROLE_DEFS.find((r) => r.id === this.role())!; }
  can(portal: string) { return this.def().portals.includes(portal); }
  set(id: RoleId, go = true) {
    this.role.set(id); try { localStorage.setItem(KEY, id); } catch { /* ignore */ }
    if (go) this.router.navigateByUrl(ROLE_DEFS.find((r) => r.id === id)!.home);
  }
}
