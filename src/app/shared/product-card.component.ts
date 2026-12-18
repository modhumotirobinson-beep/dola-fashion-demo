import { Component, EventEmitter, Input, Output, inject } from '@angular/core';
import { PicComponent } from './pic.component';
import { GoDirective, RevealDirective } from './directives';
import { BdtPipe } from './bdt.pipe';
import { Product } from '../core/models';
import { PricingService } from '../core/services/pricing.service';
import { StoreService } from '../core/services/store.service';
import { UiService } from '../core/services/ui.service';

export const stockTotal = (p: Product) => Object.values(p.stock || {}).reduce((a, b) => a + (b as number), 0);

@Component({
  selector: 'app-product-card', standalone: true, imports: [PicComponent, GoDirective, RevealDirective, BdtPipe],
  template: `
  <article class="card p-card rv">
    <div class="p-media">
      <a [go]="['/product', p.id]" [attr.aria-label]="p.name"><app-pic [name]="p.img" [alt]="p.name" cls="p-img" [w]="600" [h]="780" [tag]="p.clientPhoto ? null : 'Demo image'" /></a>
      @if (p.isBest) { <span class="crown-tag"><svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M3 18h18l-1.5-9L14 13l-2-6-2 6-5.5-4z"/></svg>Bestseller</span> }
      <span class="badge-stack">@if (p.isNew && !p.isBest) { <span class="badge badge-new">New</span> }@if (p.discount) { <span class="badge badge-off save-badge pop-in">−{{ p.discount }}%</span> }</span>
      <button class="icon-btn heart-btn" type="button" [class.is-on]="store.inWishlist(p.id)" (click)="store.toggleWish(p.id)" [attr.aria-label]="'Save ' + p.name + ' to wishlist'" [attr.aria-pressed]="store.inWishlist(p.id)">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.4A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg></button>
      @if (!made && total === 0) { <span class="soldout-stamp">Sold out</span> }
      <button type="button" class="btn btn-gold btn-sm quick-add" [disabled]="!made && total === 0" (click)="quick.emit(p)">Quick add</button>
    </div>
    <div class="p-body"><small class="p-cat">{{ p.category }} · {{ p.collection }}</small>
      <h3 class="p-name"><a [go]="['/product', p.id]">{{ p.name }}</a></h3>
      <div class="p-price"><span class="price">@if (p.discount) { <s>{{ p.price | bdt }}</s> }{{ sale | bdt }}</span></div>
      <div class="stars sm" [attr.aria-label]="p.rating + ' out of 5'">★ {{ p.rating.toFixed(1) }} <small>({{ p.reviewsCount }})</small></div>
      <div class="p-dots">@for (c of p.colors; track c.name) { <span class="p-dot" [class.is-on]="c.name === p.imgColor" [style.background]="c.hex" [title]="c.name"></span> }<small>Shown in {{ p.imgColor }}</small></div>
      <span class="badge" [class.badge-made]="made" [class.badge-ready]="!made">{{ made ? 'Made to order · 7–14 days' : 'Ready stock · ships in 1–3 days' }}</span>
      @if (!made && total > 0 && total <= 5) { <span class="stock-low"> Only {{ total }} left</span> }
      <div class="card-actions"><button type="button" class="btn btn-dark btn-sm" (click)="quick.emit(p)">Quick view</button>
        <button type="button" class="btn btn-gold btn-sm" [disabled]="!made && total === 0" (click)="store.addProduct(p.id, defSize)">Add to bag</button></div>
    </div>
  </article>`
})
export class ProductCardComponent {
  store = inject(StoreService); private pricing = inject(PricingService);
  @Input({ required: true }) p!: Product;
  @Output() quick = new EventEmitter<Product>();
  get made() { return this.p.madeToOrder; }
  get total() { return stockTotal(this.p); }
  get sale() { return this.pricing.salePrice(this.p); }
  get defSize() { return this.p.sizes.includes('M') ? 'M' : this.p.sizes[0]; }
}
