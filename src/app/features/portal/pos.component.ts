import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { BdtPipe } from '../../shared/bdt.pipe';
import { GoDirective } from '../../shared/directives';
import { PicComponent } from '../../shared/pic.component';
import { DOLA } from '../../core/data/catalog';
import { Product } from '../../core/models';
import { PricingService } from '../../core/services/pricing.service';
import { RoleService } from '../../core/services/role.service';
import { PortalGateComponent } from './portal-gate.component';

interface Line { pid: string; name: string; size: string; unit: number; qty: number; }
@Component({
  selector: 'app-pos', standalone: true, imports: [FormsModule, BdtPipe, GoDirective, PicComponent, PortalGateComponent],
  template: `
  @if (!rs.can('pos')) { <app-portal-gate title="The outlet point of sale" portal="pos" /> } @else {
  <main class="portal" data-portal="pos">
    <div class="portal-top"><div><small class="p-cat">Outlet POS · Jamuna Future Park</small><h1 class="portal-h">Point of sale</h1></div><span class="sim-flag">Demo · no real payment, receipt printer or stock database</span>
      <a class="btn btn-ghost btn-sm" [go]="['/book']">Book outlet measurement</a></div>
    <div class="pos-layout">
      <section class="p-card"><div class="tbl-tools"><input class="input" type="search" placeholder="Search product or SKU…" [ngModel]="q()" (ngModelChange)="q.set($event)" aria-label="Search products"><select class="input" [ngModel]="cat()" (ngModelChange)="cat.set($event)" aria-label="Category"><option value="">All categories</option>@for (c of cats; track c) { <option>{{ c }}</option> }</select></div>
        <div class="pos-items">@for (p of list(); track p.id) { <button type="button" class="pos-item" (click)="add(p)" [disabled]="stockOf(p) < 1" [attr.aria-label]="'Add ' + p.name">
          <app-pic [name]="p.img" [alt]="p.name" cls="pos-img" [w]="200" [h]="260" [tag]="null" /><b>{{ p.name }}</b><small>{{ pricing.salePrice(p) | bdt }} · {{ stockOf(p) }} in stock</small></button> }</div></section>

      <aside class="p-card pos-cart"><h2>Sale</h2>
        @for (l of lines(); track l.pid + l.size) { <div class="pos-line"><div><b>{{ l.name }}</b><small>
          <select class="input" style="min-height:34px;width:auto" [ngModel]="l.size" (ngModelChange)="setSize(l, $event)" [attr.aria-label]="'Size for ' + l.name">@for (s of sizes; track s) { <option>{{ s }}</option> }</select></small></div>
          <span class="qty"><button type="button" (click)="qty(l, -1)" aria-label="Decrease">−</button><b>{{ l.qty }}</b><button type="button" (click)="qty(l, 1)" aria-label="Increase">+</button></span><b>{{ l.unit * l.qty | bdt }}</b></div> }
        @if (!lines().length) { <p class="empty">Tap a product to add it.</p> }
        <div class="field"><label for="pos-c">Customer mobile (optional)</label><input id="pos-c" class="input" inputmode="tel" maxlength="14" [(ngModel)]="cust"></div>
        <div class="field"><label for="pos-d">Discount (%)</label><input id="pos-d" class="input" type="number" min="0" max="50" [ngModel]="disc()" (ngModelChange)="disc.set(+$event)"><small class="hint">Sales staff can give up to {{ cap() }}%. More needs a Manager.</small></div>
        <div class="sum-box"><div class="sum-line"><span>Subtotal</span><b>{{ sub() | bdt }}</b></div><div class="sum-line"><span>Discount</span><b>−{{ discAmt() | bdt }}</b></div><div class="sum-line total"><span>Total</span><b>{{ total() | bdt }}</b></div></div>
        <p class="q-label">Payment</p><div class="chip-row">@for (m of methods; track m) { <button type="button" class="chip" [class.is-on]="pay() === m" (click)="pay.set(m)">{{ m }}</button> }</div>
        @if (pay() === 'Cash') { <div class="field"><label for="pos-t">Cash received (৳)</label><input id="pos-t" class="input" type="number" [ngModel]="tender()" (ngModelChange)="tender.set(+$event)"><small class="hint">Change: {{ change() | bdt }}</small></div> }
        @if (err()) { <small class="field-err" role="alert">{{ err() }}</small> }
        <button type="button" class="btn btn-gold btn-lg btn-block" [disabled]="!lines().length" (click)="complete()">Complete sale</button></aside>
    </div>
    <div class="p-card"><h2>Today’s sales ({{ sales().length }}) · {{ salesTotal() | bdt }}</h2><div class="tbl-wrap"><table class="dt"><thead><tr><th>Receipt</th><th>Time</th><th>Payment</th><th class="num">Total</th></tr></thead><tbody>@for (s of sales(); track s.id) { <tr><td>{{ s.id }}</td><td>{{ s.time }}</td><td>{{ s.pay }}</td><td class="num">{{ s.total | bdt }}</td></tr> }@if (!sales().length) { <tr><td colspan="4">No sales yet.</td></tr> }</tbody></table></div></div>
  </main>
  @if (receipt(); as r) { <div class="modal-scrim" (click)="receipt.set(null)"><div class="modal receipt" role="dialog" aria-modal="true" (click)="$event.stopPropagation()">
    <h2>DOLA FASHION</h2><p class="price-note">Jamuna Future Park, Kuril, Dhaka · {{ r.time }} · {{ r.id }}</p>
    @for (l of r.lines; track l.pid + l.size) { <div class="sum-line"><span>{{ l.name }} ({{ l.size }}) × {{ l.qty }}</span><b>{{ l.unit * l.qty | bdt }}</b></div> }
    <div class="sum-line"><span>Discount</span><b>−{{ r.disc | bdt }}</b></div><div class="sum-line total"><span>Total ({{ r.pay }})</span><b>{{ r.total | bdt }}</b></div>
    <p class="price-note">Demo receipt — not a valid tax invoice.</p><div class="card-actions"><button type="button" class="btn btn-gold" (click)="print()">Print</button><button type="button" class="btn btn-ghost" (click)="receipt.set(null)">New sale</button></div></div></div> }
  }`
})
export class PosComponent {
  rs = inject(RoleService); pricing = inject(PricingService); sizes: string[] = DOLA.SIZES; methods = ['Cash', 'bKash (simulated)', 'Nagad (simulated)', 'Card (simulated)'];
  all: Product[] = (DOLA.PRODUCTS as Product[]).filter((p) => p.category !== 'Custom Outfits'); cats = [...new Set(this.all.map((p) => p.category))];
  q = signal(''); cat = signal(''); lines = signal<Line[]>([]); disc = signal(0); pay = signal('Cash'); tender = signal(0); cust = ''; err = signal(''); receipt = signal<any>(null); sales = signal<any[]>([]);
  sold = signal<Record<string, number>>({});
  list = computed(() => { const q = this.q().trim().toLowerCase(); return this.all.filter((p) => (!this.cat() || p.category === this.cat()) && (!q || `${p.name} ${p.sku}`.toLowerCase().includes(q))); });
  stockOf(p: Product) { return Object.values(p.stock || {}).reduce((a: number, b: any) => a + (+b || 0), 0) - (this.sold()[p.id] || 0); }
  cap() { return this.rs.role() === 'sales' ? 10 : 50; }
  sub = computed(() => this.lines().reduce((a, l) => a + l.unit * l.qty, 0)); discAmt = computed(() => Math.round((this.sub() * Math.min(this.disc(), 50)) / 100)); total = computed(() => this.sub() - this.discAmt());
  change = computed(() => Math.max(0, this.tender() - this.total())); salesTotal = computed(() => this.sales().reduce((a, s) => a + s.total, 0));
  add(p: Product) { const size = 'M'; this.lines.update((l) => { const f = l.find((x) => x.pid === p.id && x.size === size); return f ? l.map((x) => (x === f ? { ...x, qty: x.qty + 1 } : x)) : [...l, { pid: p.id, name: p.name, size, unit: this.pricing.salePrice(p), qty: 1 }]; }); }
  qty(l: Line, d: number) { this.lines.update((a) => a.map((x) => (x === l ? { ...x, qty: x.qty + d } : x)).filter((x) => x.qty > 0)); }
  setSize(l: Line, s: string) { this.lines.update((a) => a.map((x) => (x === l ? { ...x, size: s } : x))); }
  complete() {
    this.err.set(''); const l = this.lines(); if (!l.length) return;
    if (this.disc() < 0 || this.disc() > this.cap()) return this.err.set(`Discount above ${this.cap()}% needs a Manager. Sign in as Manager (View as menu).`);
    if (this.pay() === 'Cash' && this.tender() < this.total()) return this.err.set('Cash received is less than the total.');
    const r = { id: 'POS-' + (4000 + this.sales().length + 1), time: new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }), lines: l, disc: this.discAmt(), total: this.total(), pay: this.pay() };
    this.sold.update((s) => { const n = { ...s }; for (const x of l) n[x.pid] = (n[x.pid] || 0) + x.qty; return n; });
    this.sales.update((s) => [r, ...s]); this.receipt.set(r); this.lines.set([]); this.disc.set(0); this.tender.set(0); this.cust = '';
  }
  print() { window.print(); }
}
