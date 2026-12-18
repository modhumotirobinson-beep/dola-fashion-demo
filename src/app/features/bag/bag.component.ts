import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HeadComponent } from '../../shared/head.component';
import { PicComponent } from '../../shared/pic.component';
import { GoDirective } from '../../shared/directives';
import { BdtPipe } from '../../shared/bdt.pipe';
import { DOLA, designOf, fabricOf, productOf } from '../../core/data/catalog';
import { BagLine } from '../../core/models';
import { StoreService } from '../../core/services/store.service';

@Component({
  selector: 'app-bag', standalone: true, imports: [HeadComponent, PicComponent, GoDirective, BdtPipe, FormsModule],
  template: `
  <main class="page" data-page="bag"><div class="wrap">
    <app-head [level]="1" eyebrow="Your bag" lead="Ready pieces and made-to-measure outfits, priced with the same numbers as the builder.">Your <span class="accent">selection</span></app-head>
    @if (!s.bag().length) {
      <div class="empty-box rv"><h2>Your bag is empty</h2><p>Add a ready piece, or build a made-to-measure outfit.</p><a class="btn btn-gold" [go]="['/shop']">Browse the shop</a> <a class="btn btn-ghost" [go]="['/designs']">Design gallery</a></div>
    } @else {
      <div class="bag-layout">
        <div class="bag-lines">
          @for (l of s.bag(); track l.key) {
            <article class="bag-line card">
              <app-pic [name]="img(l)" [alt]="s.lineName(l)" [w]="120" [h]="150" [tag]="null" />
              <div class="bag-info"><b>{{ s.lineName(l) }}</b>
                <small>{{ detail(l) }}</small>
                @if (s.isCustom(l)) { <span class="badge badge-made">Made to order · 7–14 days</span> }
                <div class="bag-controls"><span class="qty"><button type="button" (click)="s.setQty(l.key, l.qty - 1)" aria-label="Decrease quantity">−</button><b>{{ l.qty }}</b><button type="button" (click)="s.setQty(l.key, l.qty + 1)" aria-label="Increase quantity">+</button></span>
                  <button type="button" class="link-btn danger" (click)="s.remove(l.key)">Remove</button></div></div>
              <div class="bag-price">{{ s.lineUnit(l) * l.qty | bdt }}</div>
            </article>
          }
        </div>
        <aside class="bag-side card">
          <h2 class="h-display h-3">Summary</h2>
          <div class="chip-row"><button type="button" class="chip" [class.is-on]="s.area() === 'inside'" (click)="s.area.set('inside')">Inside Dhaka</button><button type="button" class="chip" [class.is-on]="s.area() === 'outside'" (click)="s.area.set('outside')">Outside Dhaka</button></div>
          <form class="coupon-form" (ngSubmit)="0"><input class="input" [ngModel]="s.couponCode()" (ngModelChange)="s.couponCode.set($event)" name="coupon" placeholder="Coupon code (try EID10)" maxlength="20" aria-label="Coupon code"></form>
          @if (t().couponMsg) { <small class="price-note">{{ t().couponMsg }}</small> }
          <label class="check-line"><input type="checkbox" [checked]="s.giftWrap()" (change)="s.giftWrap.set(!s.giftWrap())"> Gift wrap +৳100</label>
          <div class="sum-box">
            <div class="sum-line"><span>Subtotal</span><b>{{ t().subtotal | bdt }}</b></div>
            @if (t().coupon) { <div class="sum-line"><span>Coupon</span><b>−{{ t().coupon | bdt }}</b></div> }
            @if (t().bundle) { <div class="sum-line"><span>Bundle saving</span><b>−{{ t().bundle | bdt }}</b></div> }
            @if (t().giftWrap) { <div class="sum-line"><span>Gift wrap</span><b>{{ t().giftWrap | bdt }}</b></div> }
            <div class="sum-line"><span>Delivery</span><b>{{ t().delivery ? (t().delivery | bdt) : 'Free' }}</b></div>
            <div class="sum-line total"><span>Total</span><b>{{ t().total | bdt }}</b></div>
          </div>
          @if (t().bridal) { <p class="advance-note">Bridal pieces need a 50% advance: {{ t().advance | bdt }} to start production.</p> }
          <a class="btn btn-gold btn-lg btn-block" [go]="['/checkout']">Checkout</a>
          <a class="btn btn-ghost btn-block" [go]="['/shop']">Keep shopping</a>
        </aside>
      </div>
    }
  </div></main>`
})
export class BagComponent {
  s = inject(StoreService); t = this.s.totals;
  img(l: BagLine) { return l.pid ? productOf(l.pid).colorImgs[l.colour ?? ''] ?? productOf(l.pid).img : designOf(l.designId!).img; }
  detail(l: BagLine) {
    if (l.pid) return `Size ${l.size}${l.colour ? ' · ' + l.colour : ''}`;
    const o = l.options ?? {}; return `${fabricOf(l.fabricId ?? designOf(l.designId!).defaultFabricId).name}${o['neckline'] ? ' · ' + o['neckline'] + ' / ' + o['sleeve'] + ' / ' + o['length'] : ''} · ${l.designId}`;
  }
}
