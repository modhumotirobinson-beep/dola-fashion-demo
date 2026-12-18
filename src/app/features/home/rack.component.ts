import { Component, HostListener, computed, inject, signal } from '@angular/core';
import { PicComponent } from '../../shared/pic.component';
import { HeadComponent } from '../../shared/head.component';
import { GoDirective } from '../../shared/directives';
import { BdtPipe } from '../../shared/bdt.pipe';
import { DOLA, galleryFor, productOf } from '../../core/data/catalog';
import { Product } from '../../core/models';
import { PricingService } from '../../core/services/pricing.service';
import { StoreService } from '../../core/services/store.service';
import { RACK_CATS, rackMatch } from './home.data';

@Component({
  selector: 'app-rack', standalone: true, imports: [PicComponent, HeadComponent, GoDirective, BdtPipe],
  template: `
  <section class="section section--cream" id="rack"><div class="wrap">
    <app-head eyebrow="The Rack" lead="Ready pieces on hangers. Tap one to lift it closer — front, detail, sizes and honest availability.">Every piece, on the <span class="accent">rail</span>.</app-head>
    <div class="rack-filters" role="group" aria-label="Filter the rack">
      @for (c of cats; track c) { <button class="chip" type="button" [class.is-on]="cat() === c" (click)="cat.set(c)">{{ c }} <span class="n">{{ count(c) }}</span></button> }
      <button class="chip ml-auto" type="button" (click)="sheet.set(true)">All filters</button>
    </div>
    <p class="rack-showing-note">Showing {{ shown().length }} {{ shown().length === 1 ? 'piece' : 'pieces' }}{{ cat() === 'All' ? '' : ' in ' + cat() }}</p>
    <div class="rack-stage" [class.focus]="!!open()"><div class="rail" aria-hidden="true"></div>
      <div class="rack-track">
        @for (p of all; track p.id; let i = $index) {
          <article class="garment" [class.g-cut]="!!p.rackCut" [class.hide]="!match(p)" [class.lifted]="open() === p.id" [style.--i]="i">
            @if (!p.rackCut) {
              <div class="hanger hanger-hook" aria-hidden="true"><svg viewBox="0 0 32 40" fill="none"><path d="M16 3c2.6 0 4.2 1.7 4.2 3.8 0 2.6-4.2 3.1-4.2 6.2" stroke="#8f723f" stroke-width="2.4" stroke-linecap="round"/><path d="M16 13v24" stroke="#8f723f" stroke-width="2.4" stroke-linecap="round"/></svg></div>
            }
            <button class="g-img" [class.g-photo]="!p.rackCut" type="button" (click)="show(p.id)" [attr.aria-label]="'View ' + p.name">
              @if (p.rackCut) { <app-pic [name]="p.rackCut.front" [alt]="p.name + ' on a hanger'" [w]="500" [h]="700" ext="png" [single]="true" [tag]="null" /> }
              @else { <app-pic [name]="p.img" [alt]="p.name" [w]="500" [h]="660" [tag]="null" /> }
            </button>
            @if (p.discount) { <span class="g-tag">−{{ p.discount }}%</span> }
            <div class="g-meta"><h4>{{ p.name }}</h4>
              <p class="g-price-line"><span class="price">@if (p.discount) { <s>{{ p.price | bdt }}</s> }{{ price(p) | bdt }}</span></p></div>
          </article>
        }
      </div>
    </div>
    <p class="center mt-16"><a class="btn btn-dark" [go]="['/shop']">Open the full shop <span class="arr">→</span></a></p>
  </div>

  <div class="rack-detail" [class.open]="!!open()" role="dialog" aria-modal="true" aria-label="Garment detail" (click)="$event.target === $event.currentTarget && close()">
    @if (cur(); as p) {
      <div class="rd-box">
        <div class="rd-img">
          <app-pic [name]="view().img" [alt]="p.name + ', ' + view().label.toLowerCase()" [w]="600" [h]="800" cls="rd-photo" [tag]="view().exact ? 'Demo image' : 'Stand-in image'" />
        </div>
        <div class="rd-in"><span class="eyebrow">{{ p.category }} · {{ p.collection }}</span>
          <h3>{{ p.name }}</h3><p class="muted0">{{ p.fabric }}</p>
          <p class="rd-price-lg"><span class="price">@if (p.discount) { <s>{{ p.price | bdt }}</s> }{{ price(p) | bdt }}</span> @if (p.discount) { <span class="save-note">Save {{ p.discount }}%</span> }</p>
          @if (views().length > 1) {
            <div class="row-gap mt-16">@for (v of views(); track v.label) { <button class="chip" type="button" [class.is-on]="v.label === view().label" (click)="viewLabel.set(v.label)">{{ v.label }}</button> }</div>
          }
          <h4 class="mini-label">Size</h4>
          <div class="rd-sizes">@for (s of sizes; track s) { <button class="size-chip" type="button" [class.is-on]="s === size()" [class.out]="p.stock[s] === 0" [disabled]="p.stock[s] === 0" (click)="size.set(s)">{{ s }}</button> }</div>
          <p class="avail-note">{{ avail() }}</p>
          <div class="row-wrap mt-8 rd-cta-row">
            <button class="btn btn-gold flex1" type="button" (click)="store.addProduct(p.id, size())">Add to bag</button>
            <button class="icon-btn heart-btn" type="button" [class.is-on]="store.inWishlist(p.id)" (click)="store.toggleWish(p.id)" aria-label="Save to wishlist">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.4A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg></button>
          </div>
          <div class="rd-nav">
            <button class="btn btn-ghost btn-sm" type="button" (click)="step(-1)">← Prev</button>
            <a class="btn btn-ghost btn-sm" [go]="['/product', p.id]" (click)="close()">Full details</a>
            <button class="btn btn-ghost btn-sm" type="button" (click)="step(1)">Next →</button>
            <button class="btn btn-dark btn-sm ml-auto" type="button" (click)="close()">Close</button>
          </div>
        </div>
      </div>
    }
  </div>

  <div class="sheet-veil" [class.open]="sheet()" (click)="sheet.set(false)"></div>
  <div class="bottom-sheet" [class.open]="sheet()" role="dialog" aria-modal="true" aria-label="Rack filters" [attr.inert]="sheet() ? null : ''"><div class="grab"></div>
    <h3 class="h-display h-3 mt0">Filter the rack</h3>
    @for (c of cats; track c) {
      <button class="filter-thumb" type="button" [class.is-on]="cat() === c" (click)="cat.set(c); sheet.set(false)">
        <span class="ft-img"><app-pic [name]="rep(c).img" alt="" [w]="54" [h]="64" [tag]="null" /></span>
        <b>{{ c }}</b><span class="n ft-n">{{ count(c) }} pieces</span></button>
    }
    <button class="btn btn-dark w-full mt-8" type="button" (click)="sheet.set(false)">Done</button>
  </div>
  </section>`
})
export class RackComponent {
  store = inject(StoreService); private pricing = inject(PricingService);
  all: Product[] = DOLA.PRODUCTS.filter((p: Product) => p.category !== 'Winter');
  cats = RACK_CATS; sizes: string[] = DOLA.SIZES;
  cat = signal('All'); sheet = signal(false); open = signal<string | null>(null); size = signal('M'); viewLabel = signal('Front');
  shown = computed(() => this.all.filter((p) => rackMatch(this.cat(), p)));
  match(p: Product) { return rackMatch(this.cat(), p); }
  count(c: string) { return this.all.filter((p) => rackMatch(c, p)).length; }
  rep(c: string) { return this.all.find((p) => rackMatch(c, p)) ?? this.all[0]; }
  price(p: Product) { return this.pricing.salePrice(p); }
  cur = computed(() => (this.open() ? productOf(this.open()!) : null));
  views = computed(() => (this.cur() ? galleryFor(this.cur()!) : []));
  view = computed(() => this.views().find((v) => v.label === this.viewLabel()) ?? this.views()[0]);
  avail = computed(() => {
    const p = this.cur(); if (!p) return ''; const n = p.stock?.[this.size()];
    return n == null ? 'Made to order — book a fitting for your size.' : n === 0 ? `Size ${this.size()} is sold out on the rack — we can stitch it to measure.` :
      n <= 3 ? `Only ${n} left in size ${this.size()} (demo stock).` : `In stock · size ${this.size()} ready to try at the outlet (demo stock).`;
  });
  show(id: string) { this.open.set(id); this.viewLabel.set('Front'); document.body.style.overflow = 'hidden'; }
  close() { this.open.set(null); document.body.style.overflow = ''; }
  step(d: number) { const ids = this.shown().map((p) => p.id); const i = ids.indexOf(this.open()!); this.open.set(ids[(i + d + ids.length) % ids.length]); this.viewLabel.set('Front'); }
  @HostListener('document:keydown', ['$event']) key(e: KeyboardEvent) {
    if (e.key === 'Escape') { this.close(); this.sheet.set(false); }
    if (this.open()) { if (e.key === 'ArrowRight') this.step(1); if (e.key === 'ArrowLeft') this.step(-1); }
  }
}
