import { Component, HostListener, OnInit, computed, inject, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { HeadComponent } from '../../shared/head.component';
import { ProductCardComponent } from '../../shared/product-card.component';
import { BdtPipe } from '../../shared/bdt.pipe';
import { RevealDirective } from '../../shared/directives';
import { DOLA } from '../../core/data/catalog';
import { Product } from '../../core/models';
import { PricingService } from '../../core/services/pricing.service';
import { UiService } from '../../core/services/ui.service';

@Component({
  selector: 'app-shop', standalone: true, imports: [HeadComponent, ProductCardComponent, BdtPipe, FormsModule, RevealDirective],
  template: `
  <main class="page" data-page="shop"><div class="wrap">
    <app-head [level]="1" eyebrow="Shop" lead="Every card says whether a piece is ready stock or made to order, and how long it takes.">Ready &amp; made-to-order <span class="accent">pieces</span></app-head>
    <div class="trust-strip rv">
      <span class="trust-item"><span class="trust-ic" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none"><path d="M3 17 17 3l4 4L7 21H3v-4Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg></span><span>Female home measurement<small>Verified staff · 8 Dhaka areas</small></span></span>
      <span class="trust-item"><span class="trust-ic" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none"><rect x="2.5" y="6" width="19" height="12" rx="2.5" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="12" r="3" stroke="currentColor" stroke-width="1.8"/></svg></span><span>Cash on delivery<small>Pay when your parcel arrives</small></span></span>
      <span class="trust-item"><span class="trust-ic" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none"><path d="m9 11.8 2.2 2.2L15.4 9.8M12 3.5 5 6v5c0 4.6 3 7.7 7 9.5 4-1.8 7-4.9 7-9.5V6l-7-2.5Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg></span><span>7-point quality check<small>Checked before every dispatch</small></span></span>
      <span class="trust-item"><span class="trust-ic" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none"><path d="M4 21V8l8-5 8 5v13M9 21v-6h6v6" stroke="currentColor" stroke-width="1.8"/></svg></span><span>Jamuna Future Park outlet<small>Try fabrics &amp; ready pieces</small></span></span>
    </div>
    <section class="shop-bar card" aria-label="Shop filters">
      <div class="shop-bar-row">
        <div class="field grow"><label for="shop-q">Search</label><input id="shop-q" class="input" type="search" [ngModel]="q()" (ngModelChange)="q.set($event)" placeholder="Search name, fabric or colour" maxlength="60"></div>
        <div class="field"><label for="shop-type">Type</label><select id="shop-type" class="input" [ngModel]="type()" (ngModelChange)="type.set($event)">@for (t of types; track t[0]) { <option [value]="t[0]">{{ t[1] }}</option> }</select></div>
        <div class="field"><label for="shop-colour">Colour</label><select id="shop-colour" class="input" [ngModel]="colour()" (ngModelChange)="colour.set($event)"><option value="">All colours</option>@for (c of colours; track c.name) { <option [value]="c.name">{{ c.name }}</option> }</select></div>
        <div class="field"><label for="shop-size">Size in stock</label><select id="shop-size" class="input" [ngModel]="size()" (ngModelChange)="size.set($event)"><option value="">Any size</option>@for (z of sizes; track z) { <option [value]="z">{{ z }}</option> }</select></div>
        <div class="field"><label for="shop-sort">Sort</label><select id="shop-sort" class="input" [ngModel]="sort()" (ngModelChange)="sort.set($event)">
          <option value="featured">Featured</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option><option value="name">Name</option><option value="rating">Rating</option></select></div>
      </div>
      <div class="shop-bar-row shop-bar-row--2">
        <div class="chip-row" role="group" aria-label="Category">@for (c of cats; track c) { <button type="button" class="chip" [class.is-on]="cat() === c" [attr.aria-pressed]="cat() === c" (click)="cat.set(c)">{{ c }} <span class="n">{{ catCount(c) }}</span></button> }</div>
        <div class="field price-field"><label for="shop-max">Max price: {{ max() | bdt }}</label><input id="shop-max" class="input range" type="range" min="450" max="15000" step="50" [ngModel]="max()" (ngModelChange)="max.set(+$event)" aria-label="Maximum price"></div>
        <button type="button" class="btn btn-ghost btn-sm" (click)="clear()" [disabled]="!active()">Clear filters</button>
      </div>
    </section>
    <p class="result-count" role="status">{{ list().length }} products</p>
    @if (list().length) { <div class="grid-cards grid-anim">@for (p of list(); track p.id) { <app-product-card [p]="p" (quick)="ui.go(['/product', $event.id])" /> }</div> }
    @else { <p class="empty">No products match these filters. <button type="button" class="link-btn" (click)="clear()">Clear filters</button></p> }
  </div></main>`
})
export class ShopComponent implements OnInit {
  ui = inject(UiService); private pricing = inject(PricingService); private route = inject(ActivatedRoute);
  all: Product[] = DOLA.PRODUCTS; sizes: string[] = DOLA.SIZES;
  cats = ['All', 'Three Piece', 'Kurti', 'Dresses', 'Custom Outfits', 'Accessories'];
  types = [['all', 'All pieces'], ['ready', 'Ready stock'], ['made', 'Made to order']];
  colours = (() => { const seen = new Map<string, string>(); this.all.forEach((p) => p.colors.forEach((c) => seen.set(c.name, c.hex))); return [...seen].map(([name, hex]) => ({ name, hex })); })();
  q = signal(''); cat = signal('All'); type = signal('all'); colour = signal(''); size = signal(''); max = signal(15000); sort = signal('featured'); open = signal(false);
  active = computed(() => [this.q(), this.cat() !== 'All', this.type() !== 'all', this.colour(), this.size(), this.max() < 15000].filter(Boolean).length);
  list = computed(() => {
    const q = this.q().trim().toLowerCase();
    let l = this.all.filter((p) =>
      (this.cat() === 'All' || p.category === this.cat()) &&
      (this.type() === 'all' || (this.type() === 'made') === p.madeToOrder) &&
      (!this.colour() || p.colors.some((c) => c.name === this.colour())) &&
      (!this.size() || (p.stock[this.size()] ?? 0) > 0) &&
      this.pricing.salePrice(p) <= this.max() &&
      (!q || `${p.name} ${p.fabric} ${p.category} ${p.collection} ${p.sku} ${p.colors.map((c) => c.name).join(' ')} ${p.category === 'Custom Outfits' ? 'bridal gown' : ''}`.toLowerCase().includes(q)));
    const s = this.sort(); const sp = (p: Product) => this.pricing.salePrice(p);
    if (s === 'low') l = [...l].sort((a, b) => sp(a) - sp(b)); else if (s === 'high') l = [...l].sort((a, b) => sp(b) - sp(a));
    else if (s === 'name') l = [...l].sort((a, b) => a.name.localeCompare(b.name)); else if (s === 'rating') l = [...l].sort((a, b) => b.rating - a.rating);
    return l;
  });
  catCount(c: string) { return c === 'All' ? this.all.length : this.all.filter((p) => p.category === c).length; }
  ngOnInit() {
    this.route.queryParamMap.subscribe((m) => {
      const q = m.get('q'), cat = m.get('cat');
      if (q != null) this.q.set(q.slice(0, 60)); if (cat && this.cats.includes(cat)) this.cat.set(cat);
    });
  }
  clear() { this.q.set(''); this.cat.set('All'); this.type.set('all'); this.colour.set(''); this.size.set(''); this.max.set(15000); this.sort.set('featured'); }
  @HostListener('document:keydown.escape') esc() { this.open.set(false); }
}
