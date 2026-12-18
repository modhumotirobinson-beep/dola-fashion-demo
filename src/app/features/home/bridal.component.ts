import { Component, computed, inject, signal } from '@angular/core';
import { PicComponent } from '../../shared/pic.component';
import { HeadComponent } from '../../shared/head.component';
import { GoDirective, RevealDirective } from '../../shared/directives';
import { BdtPipe } from '../../shared/bdt.pipe';
import { designOf, fabricOf, productOf } from '../../core/data/catalog';
import { PricingService } from '../../core/services/pricing.service';
import { StoreService } from '../../core/services/store.service';
import { HomeState } from './home.state';
import { BRIDAL } from './home.data';

@Component({
  selector: 'app-bridal', standalone: true, imports: [PicComponent, HeadComponent, GoDirective, RevealDirective, BdtPipe],
  template: `
  <section class="section section--cream" id="bridal"><div class="wrap">
    <app-head eyebrow="Bridal" [center]="true" lead="Five bridal muses in an arch fan. Bring one to the centre to see her price and book a fitting.">For the <span class="accent">big day</span>.</app-head>
    <div class="bridal-ring-row">
      <span class="cd-ring" role="img" aria-label="Days left to book bridal for Eid"><svg width="104" height="104" viewBox="0 0 104 104"><circle cx="52" cy="52" r="46" fill="none" stroke="#efe6d4" stroke-width="8"/><circle cx="52" cy="52" r="46" fill="none" stroke="#b69560" stroke-width="8" stroke-linecap="round" stroke-dasharray="289" [attr.stroke-dashoffset]="289 * (1 - st.progress())" transform="rotate(-90 52 52)"/></svg><b><span>{{ st.daysLeft() }}</span><small>days to Eid</small></b></span>
      <p class="lead m0">Bridal pieces take 3–5 weeks. Book the fitting before the Eid order book closes and your production slot is held first.</p>
    </div>
    <div class="wed-timeline rv" aria-label="Bridal planning timeline"><div class="wt-line"><i></i></div><div class="wt-steps">
      @for (w of steps; track w[0]) { <div class="wt-step"><span class="wt-dot">{{ w[0] }}</span><b>{{ w[1] }}</b><small>{{ w[2] }}</small></div> }
    </div></div>
    <div class="bridal-fan">
      @for (b of items; track b.key; let i = $index) {
        <article class="bridal-card" [class.is-centre]="i === idx()" tabindex="0" role="button" [attr.aria-label]="b.name" (click)="set(i)" (keydown.enter)="set(i)"
          [style.transform]="tf(i)" [style.opacity]="1 - abs(i) * 0.3" [style.filter]="i === idx() ? 'none' : 'saturate(.8) brightness(.94)'" [style.zIndex]="10 - abs(i)">
          <span class="arch-frame"><app-pic [name]="b.img" [alt]="b.name" [w]="720" [h]="1008" /></span>
          @if (b.off) { <span class="disc-tag">−{{ b.off }}%</span> }
        </article>
      }
    </div>
    <div class="bridal-info" aria-live="polite">
      <h3>{{ cur().name }}</h3><p class="b-note">{{ cur().note }}</p>
      <p class="price">@if (cur().was > cur().price) { <s>{{ cur().was | bdt }}</s> }{{ cur().kind === 'design' ? 'from ' : '' }}{{ cur().price | bdt }}</p>
      <div class="bridal-ctas"><button class="btn btn-gold" type="button" (click)="add()">Add to cart</button>
        @if (cur().kind === 'product') { <button class="icon-btn heart-btn" type="button" [class.is-on]="store.inWishlist(cur().id)" (click)="store.toggleWish(cur().id)" aria-label="Save to wishlist"><svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.4A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg></button> }
        <a class="btn btn-ghost" [go]="['/book']">Book bridal fitting</a></div>
      <p class="fine-note">50% advance to start production (demo).</p>
    </div>
    <div class="reel-nav mt-10">
      <button class="icon-btn" type="button" (click)="set(idx() - 1)" aria-label="Previous bridal piece"><svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M15 5l-7 7 7 7" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg></button>
      <button class="icon-btn" type="button" (click)="set(idx() + 1)" aria-label="Next bridal piece"><svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M9 5l7 7-7 7" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg></button>
    </div>
  </div></section>`
})
export class BridalComponent {
  st = inject(HomeState); store = inject(StoreService); private pricing = inject(PricingService);
  idx = signal(2);
  steps = [['1', 'Book fitting', '8+ weeks out'], ['2', 'First trial', '4 weeks out'], ['3', 'Final fitting', '1 week out'], ['4', 'Big day', 'Ready to wear']];
  items = BRIDAL.map((b) => {
    if (b.kind === 'design') {
      const d = designOf(b.id), price = this.pricing.designCardPrice(d.id), was = d.v3BasePrice;
      return { key: b.id, kind: 'design', id: d.id, name: d.name, note: fabricOf(d.defaultFabricId).name + ' · made to measure', price, was: was > price ? was : price, img: b.img, off: was > price ? Math.round((1 - price / was) * 100) : 0 };
    }
    const p = productOf(b.id), price = this.pricing.salePrice(p);
    return { key: p.id, kind: 'product', id: p.id, name: p.name, note: p.fabric, price, was: p.discount ? p.price : price, img: b.img, off: p.discount };
  });
  cur = computed(() => this.items[this.idx()]);
  abs(i: number) { return Math.abs(i - this.idx()); }
  tf(i: number) { const o = i - this.idx(), a = Math.abs(o); return `translateX(calc(-50% + ${o * 58}%)) rotate(${o * 7}deg) scale(${1 - a * 0.09}) translateY(${a * 22}px)`; }
  set(i: number) { this.idx.set((i + this.items.length) % this.items.length); }
  add() { const c = this.cur(); c.kind === 'design' ? this.store.addDesign(c.id) : this.store.addProduct(c.id); }
}
