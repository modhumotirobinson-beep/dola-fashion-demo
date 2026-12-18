import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HeadComponent } from '../../shared/head.component';
import { GoDirective } from '../../shared/directives';
import { BdtPipe } from '../../shared/bdt.pipe';
import { DOLA } from '../../core/data/catalog';
import { StoreService } from '../../core/services/store.service';
import { UiService } from '../../core/services/ui.service';

@Component({
  selector: 'app-checkout', standalone: true, imports: [HeadComponent, GoDirective, BdtPipe, FormsModule],
  template: `
  <main class="page" data-page="checkout"><div class="wrap">
    <app-head [level]="1" eyebrow="Checkout" lead="Guest checkout — no account needed. Demo checkout: no real payment is taken.">Almost <span class="accent">yours</span></app-head>
    @if (!s.bag().length) {
      <div class="empty-box rv"><h2>Your bag is empty</h2><p>Add a piece first, then come back to checkout.</p><a class="btn btn-gold" [go]="['/shop']">Browse the shop</a></div>
    } @else {
      <div class="checkout-layout">
        <form class="checkout-form card" (ngSubmit)="place()" novalidate>
          <h2>Delivery details</h2>
          <div class="field"><label for="k-name">Full name *</label><input id="k-name" class="input" name="name" [(ngModel)]="f.name" maxlength="60" autocomplete="name">@if (e().name) { <small class="field-err" role="alert">{{ e().name }}</small> }</div>
          <div class="field"><label for="k-phone">Phone *</label><input id="k-phone" class="input" name="phone" [(ngModel)]="f.phone" maxlength="20" inputmode="tel" autocomplete="tel" placeholder="01XXXXXXXXX">@if (e().phone) { <small class="field-err" role="alert">{{ e().phone }}</small> }</div>
          <div class="field"><label>Delivery area *</label><div class="chip-row">
            <button type="button" class="chip" [class.is-on]="s.area() === 'inside'" (click)="s.area.set('inside')">Inside Dhaka · ৳80</button>
            <button type="button" class="chip" [class.is-on]="s.area() === 'outside'" (click)="s.area.set('outside')">Outside Dhaka · ৳150</button></div></div>
          <div class="field"><label for="k-area">District / area *</label><select id="k-area" class="input" name="area" [(ngModel)]="f.area">@for (a of areas; track a) { <option>{{ a }}</option> }</select></div>
          <div class="field"><label for="k-addr">Address *</label><textarea id="k-addr" class="input" name="address" rows="2" maxlength="200" [(ngModel)]="f.address" autocomplete="street-address"></textarea>@if (e().address) { <small class="field-err" role="alert">{{ e().address }}</small> }</div>
          <h2>Payment</h2>
          <div class="pay-list">@for (m of methods; track m) { <button type="button" class="pay-opt" [class.is-on]="f.payment === m" (click)="f.payment = m"><b>{{ m }}</b><small>{{ note(m) }}</small></button> }</div>
          <p class="price-note">Demo: no money moves. The live store verifies payments server-side with the gateway before confirming.</p>
          <button class="btn btn-gold btn-lg btn-block" type="submit">Place demo order · {{ t().total | bdt }}</button>
        </form>
        <aside class="order-side card"><h2 class="h-display h-3">Your order</h2>
          @for (l of s.bag(); track l.key) { <div class="sum-line item"><span>{{ s.lineName(l) }} × {{ l.qty }}</span><b>{{ s.lineUnit(l) * l.qty | bdt }}</b></div> }
          <div class="sum-box">
            <div class="sum-line"><span>Subtotal</span><b>{{ t().subtotal | bdt }}</b></div>
            @if (t().coupon) { <div class="sum-line"><span>Coupon</span><b>−{{ t().coupon | bdt }}</b></div> }
            @if (t().bundle) { <div class="sum-line"><span>Bundle saving</span><b>−{{ t().bundle | bdt }}</b></div> }
            <div class="sum-line"><span>Delivery</span><b>{{ t().delivery ? (t().delivery | bdt) : 'Free' }}</b></div>
            <div class="sum-line total"><span>Total</span><b>{{ t().total | bdt }}</b></div></div>
          @if (t().bridal) { <p class="advance-note">Bridal advance due now: {{ t().advance | bdt }} (50%).</p> }
        </aside>
      </div>
    }
  </div></main>`
})
export class CheckoutComponent {
  s = inject(StoreService); private ui = inject(UiService); t = this.s.totals;
  areas: string[] = DOLA.ALL_AREAS; methods: string[] = DOLA.PAY_METHODS;
  f = { name: '', phone: '', area: 'Gulshan', address: '', payment: 'Cash on Delivery' }; e = signal<any>({});
  note(m: string) { return m === 'Cash on Delivery' ? 'Pay when it arrives' : m === 'Bank Transfer' ? 'Details after order' : 'Simulated in demo'; }
  place() {
    const e: Record<string, string> = {};
    if (this.f.name.trim().length < 2) e['name'] = 'Enter your full name.';
    if (!/^(\+?880|0)1[3-9]\d{8}$/.test(this.f.phone.replace(/[\s-]/g, ''))) e['phone'] = 'Enter a valid Bangladesh mobile number, like 01712345678.';
    if (this.f.address.trim().length < 8) e['address'] = 'Enter your full delivery address.';
    this.e.set(e); if (Object.keys(e).length) return;
    const o = this.s.placeOrder(this.f);
    this.ui.go(['/tracking'], { queryParams: { id: o.id, placed: 1 } });
  }
}
