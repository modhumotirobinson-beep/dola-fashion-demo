import { Injectable, computed, effect, inject, signal } from '@angular/core';
import { BagLine } from '../models';
import { DOLA, designOf, productOf } from '../data/catalog';
import { PricingService } from './pricing.service';
import { UiService } from './ui.service';

const KEY = 'dola-ng-demo-v1';

export interface Totals {
  subtotal: number; coupon: number; couponMsg: string; bundle: number; delivery: number; giftWrap: number;
  total: number; advance: number; bridal: boolean; count: number;
}

/** Bag, wishlist and checkout state. Saved in this browser only (demo). */
@Injectable({ providedIn: 'root' })
export class StoreService {
  private pricing = inject(PricingService);
  private ui = inject(UiService);

  readonly bag = signal<BagLine[]>([]);
  readonly wishlist = signal<string[]>([]);
  readonly couponCode = signal('');
  readonly area = signal<'inside' | 'outside'>('inside');
  readonly giftWrap = signal(false);
  readonly lastOrder = signal<any>(null);
  readonly bagPulse = signal(0);

  readonly count = computed(() => this.bag().reduce((a, l) => a + l.qty, 0));

  constructor() {
    try {
      const s = JSON.parse(localStorage.getItem(KEY) || '{}');
      if (Array.isArray(s.bag)) this.bag.set(s.bag);
      if (Array.isArray(s.wishlist)) this.wishlist.set(s.wishlist);
      if (s.lastOrder) this.lastOrder.set(s.lastOrder);
    } catch { /* storage optional */ }
    effect(() => {
      const data = { bag: this.bag(), wishlist: this.wishlist(), lastOrder: this.lastOrder() };
      try { localStorage.setItem(KEY, JSON.stringify(data)); } catch { /* ignore */ }
    });
  }

  lineName(l: BagLine) { return l.pid ? productOf(l.pid).name : designOf(l.designId!).name; }
  lineUnit(l: BagLine) {
    if (l.pid) return this.pricing.salePrice(productOf(l.pid)) + (l.size === 'Custom Fit' ? DOLA.customFitFee : 0);
    return this.pricing.outfit({ designId: l.designId, fabricId: l.fabricId, options: l.options }).unit;
  }
  isCustom(l: BagLine) { return !!l.designId; }

  addProduct(pid: string, size = 'M', colour?: string, quiet = false) {
    const key = `p:${pid}:${size}:${colour ?? ''}`;
    this.upsert({ key, pid, size, colour, qty: 1 });
    if (!quiet) this.ui.toast('Added to bag', productOf(pid).name);
  }
  addDesign(designId: string, fabricId?: string, options?: Record<string, string>, quiet = false) {
    const key = `d:${designId}:${fabricId ?? ''}:${JSON.stringify(options ?? {})}`;
    this.upsert({ key, designId, fabricId, options, size: 'Custom Fit', qty: 1 });
    if (!quiet) this.ui.toast('Added to bag', designOf(designId).name);
  }
  private upsert(line: BagLine) {
    this.bag.update((b) => {
      const i = b.findIndex((x) => x.key === line.key);
      if (i >= 0) { const c = [...b]; c[i] = { ...c[i], qty: Math.min(99, c[i].qty + 1) }; return c; }
      return [...b, line];
    });
    this.bagPulse.update((n) => n + 1);
  }
  setQty(key: string, qty: number) {
    this.bag.update((b) => (qty <= 0 ? b.filter((l) => l.key !== key) : b.map((l) => (l.key === key ? { ...l, qty: Math.min(99, qty) } : l))));
  }
  remove(key: string) { this.setQty(key, 0); }
  clear() { this.bag.set([]); this.couponCode.set(''); this.giftWrap.set(false); }

  inWishlist(pid: string) { return this.wishlist().includes(pid); }
  toggleWish(pid: string) {
    const on = !this.inWishlist(pid);
    this.wishlist.update((w) => (on ? [...w, pid] : w.filter((x) => x !== pid)));
    this.ui.toast(on ? 'Saved to wishlist' : 'Removed from wishlist', productOf(pid).name);
  }

  readonly totals = computed<Totals>(() => {
    const bag = this.bag();
    const subtotal = bag.reduce((a, l) => a + this.lineUnit(l) * l.qty, 0);
    const c = DOLA.COUPONS.find((x: any) => x.code === this.couponCode().trim().toUpperCase());
    let coupon = 0; let couponMsg = '';
    if (this.couponCode().trim()) {
      if (!c || !c.active) couponMsg = 'This coupon code is not valid.';
      else if (subtotal < c.min) couponMsg = `Add ৳${(c.min - subtotal).toLocaleString('en-IN')} more to use ${c.code}.`;
      else { coupon = c.kind === 'percent' ? Math.round((subtotal * c.value) / 100) : c.value; couponMsg = `${c.code} applied.`; }
    }
    const bundle = this.pricing.bundleSave(bag.filter((l) => l.pid).map((l) => l.pid!));
    const after = subtotal - coupon - bundle;
    const delivery = !bag.length ? 0 : after >= DOLA.DELIVERY.freeAbove ? 0 : this.area() === 'outside' ? DOLA.DELIVERY.outside : DOLA.DELIVERY.inside;
    const giftWrap = this.giftWrap() && bag.length ? 100 : 0;
    const total = after + delivery + giftWrap;
    const bridal = bag.some((l) => l.designId && designOf(l.designId).bridal);
    const advance = bridal ? Math.round((total * DOLA.bridalAdvancePct) / 100) : 0;
    return { subtotal, coupon, couponMsg, bundle, delivery, giftWrap, total, advance, bridal, count: this.count() };
  });

  placeOrder(info: { name: string; phone: string; address: string; area: string; payment: string }) {
    const t = this.totals();
    const custom = this.bag().some((l) => this.isCustom(l));
    const id = 'DF-' + (26000 + Math.floor(Math.random() * 900) + 100);
    const order = {
      id, placed: new Date().toISOString(), custom, info, total: t.total, advance: t.advance, totals: t,
      lines: this.bag().map((l) => ({ name: this.lineName(l), qty: l.qty, unit: this.lineUnit(l), custom: this.isCustom(l) }))
    };
    this.lastOrder.set(order);
    this.clear();
    return order;
  }
}
