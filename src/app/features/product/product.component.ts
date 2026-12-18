import { Component, OnInit, computed, effect, inject, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Title } from '@angular/platform-browser';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { PicComponent } from '../../shared/pic.component';
import { GoDirective } from '../../shared/directives';
import { ProductCardComponent } from '../../shared/product-card.component';
import { BdtPipe } from '../../shared/bdt.pipe';
import { DOLA, productOf } from '../../core/data/catalog';
import { Product, ViewKey } from '../../core/models';
import { PricingService } from '../../core/services/pricing.service';
import { StoreService } from '../../core/services/store.service';
import { UiService } from '../../core/services/ui.service';
import { PhotoStore } from '../../core/services/photo-store.service';

const TABS: { key: ViewKey; label: string }[] = [
  { key: 'front', label: 'Front' }, { key: 'back', label: 'Back' }, { key: 'side', label: 'Side' }, { key: 'detail', label: 'Detail' }, { key: 'fabric', label: 'Fabric' }
];
const DEMO_REVIEWS = [
  { n: 'Nusrat J.', d: 'Nov 2026', t: 'Beautiful finish and the colour is exactly as shown. Fits the way the fit note says.' },
  { n: 'Farhana A.', d: 'Oct 2026', t: 'Arrived on time, packed neatly. The fabric feels much better than the price suggests.' },
  { n: 'Tasnim R.', d: 'Sep 2026', t: 'Got it altered once at the outlet — free and quick. Will order again for Eid.' }
];

@Component({
  selector: 'app-product', standalone: true, imports: [PicComponent, GoDirective, ProductCardComponent, BdtPipe],
  template: `
  <main class="page" data-page="product"><div class="wrap">
    <p class="crumbs"><a [go]="['/shop']">Shop</a> / {{ p().category }} / {{ p().name }}</p>
    <div class="product-grid">
      <div class="gallery">
        <div class="gallery-main" #gm [class.zoomed]="zoom()" (mousemove)="pan($event, gm)" (mouseleave)="unpan(gm)">
          @if (cur(); as v) {
            @if (v.url) { <img class="gallery-img" [src]="v.url" [alt]="p().name + ' ' + v.label" width="900" height="1100"><span class="demo-tag">Your demo upload</span> }
            @else if (v.img) { <app-pic [name]="v.img" [alt]="p().name + ' ' + v.label.toLowerCase()" cls="gallery-img" [w]="900" [h]="1100" [eager]="true" [tag]="v.exact ? (p().clientPhoto ? null : 'Demo image') : 'Stand-in image'" /> }
            @else {
              <div class="gallery-missing" role="img" [attr.aria-label]="v.label + ' view not photographed yet'">
                <b>{{ v.label }} view not photographed yet</b>
                <p>The supplied photo set has no {{ v.label.toLowerCase() }} shot for this piece. Upload one below (demo) or shoot it for launch.</p>
              </div>
            }
          }
          <button type="button" class="btn btn-ghost btn-sm zoom-btn" (click)="zoom.set(!zoom())">{{ zoom() ? 'Close zoom' : 'Zoom' }}</button>
        </div>
        <div class="gallery-thumbs" role="tablist" aria-label="Photo views">
          @for (t of views(); track t.key + t.label) {
            <button type="button" class="thumb-btn" role="tab" [class.is-on]="t.label === curLabel()" [class.is-missing]="!t.img && !t.url" [attr.aria-selected]="t.label === curLabel()" (click)="curLabel.set(t.label)">
              @if (t.url) { <img [src]="t.url" alt="" width="64" height="80"> } @else if (t.img) { <app-pic [name]="t.img" alt="" [w]="64" [h]="80" [tag]="null" /> } @else { <span class="thumb-empty" aria-hidden="true">＋</span> }
              <small>{{ t.label }}</small>
            </button>
          }
        </div>
        <div class="gallery-admin">
          <label class="btn btn-ghost btn-sm">Upload {{ curLabel().toLowerCase() }} photo (demo)
            <input type="file" accept="image/*" class="sr-only" (change)="upload($event)"></label>
          @if (cur()?.url) { <button type="button" class="btn btn-ghost btn-sm" (click)="removeUpload()">Remove my upload</button> }
          <p class="price-note">Demo only: uploads stay in this browser and show nowhere else. The live store will save gallery photos from the Admin dashboard.</p>
        </div>
        <p class="price-note">{{ p().clientPhoto ? 'Photos supplied by Dola Fashion.' : 'Demo imagery.' }} Demo model 5′6″ · wears size M.</p>
      </div>
      <div class="product-info">
        <small class="p-cat">{{ p().category }} · {{ p().collection }}</small>
        <h1 class="h-display h-1">{{ p().name }}</h1>
        <div class="stars" [attr.aria-label]="p().rating + ' out of 5'">★ {{ p().rating.toFixed(1) }} <small>({{ p().reviewsCount }} demo reviews)</small></div>
        <div class="p-price big"><span class="price">@if (p().discount) { <s>{{ p().price | bdt }}</s> }{{ sale() | bdt }}</span>@if (p().discount) { <span class="badge badge-off">−{{ p().discount }}%</span> }</div>
        <span class="badge" [class.badge-made]="p().madeToOrder" [class.badge-ready]="!p().madeToOrder">{{ p().madeToOrder ? 'Made to order · 7–14 days' : 'Ready stock' }}</span> <span class="badge badge-fit">{{ p().fitNote }}</span>
        <p>{{ p().desc }}</p>
        <p class="q-label">Colour: <b>{{ colour() }}</b></p>
        <div class="swatch-row">@for (c of p().colors; track c.name) { <button type="button" class="swatch" [class.is-on]="c.name === colour()" [style.background]="c.hex" [title]="c.name" [attr.aria-label]="c.name" [attr.aria-pressed]="c.name === colour()" (click)="setColour(c.name)"></button> }</div>
        <p class="price-note">{{ p().colors.length === 1 ? 'Photographed in ' + colour() + '. Ask us about other colours when you book a fitting.' : 'Tap a colour to see its photo.' }}</p>
        <p class="q-label">Size <a class="link-btn" [go]="['/measure-guide']">Size guide</a></p>
        <div class="chip-row">@for (s of p().sizes; track s) { <button type="button" class="size-chip" [class.is-on]="size() === s" [class.out]="p().stock[s] === 0" [disabled]="p().stock[s] === 0" [attr.aria-pressed]="size() === s" (click)="size.set(s)">{{ s }}</button> }
          <button type="button" class="size-chip" [class.is-on]="size() === 'Custom Fit'" (click)="size.set('Custom Fit')">Custom Fit</button></div>
        @if (err()) { <small class="field-err" role="alert">{{ err() }}</small> }
        <p class="price-note">{{ stockNote() }}</p>
        <div class="qty-row"><span class="q-label">Quantity</span><span class="qty"><button type="button" (click)="qty.set(max(1, qty() - 1))" aria-label="Decrease quantity">−</button><b>{{ qty() }}</b><button type="button" (click)="qty.set(qty() + 1)" aria-label="Increase quantity">+</button></span></div>
        <div class="product-actions">
          <button type="button" class="btn btn-gold btn-lg" (click)="add(false)">Add to bag</button>
          <button type="button" class="btn btn-dark btn-lg" (click)="add(true)">Buy now</button>
          <button class="icon-btn heart-btn" type="button" [class.is-on]="store.inWishlist(p().id)" (click)="store.toggleWish(p().id)" aria-label="Save to wishlist"><svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.4A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg></button>
        </div>
        <div class="acc-list">
          @for (a of acc(); track a[0]; let i = $index) {
            <div class="acc" [class.open]="openAcc() === i"><button type="button" (click)="openAcc.set(openAcc() === i ? -1 : i)" [attr.aria-expanded]="openAcc() === i"><span>{{ a[0] }}</span><span class="chev" aria-hidden="true">▾</span></button>
              <div class="acc-body"><div class="acc-in"><p>{{ a[1] }}</p></div></div></div>
          }
        </div>
      </div>
    </div>
    <section class="section-in"><h2 class="h-display h-2">Reviews</h2>
      <p class="demo-note"><span class="demo-tag">Demo</span> Demo reviews for this prototype. The live store shows verified customer reviews only.</p>
      @for (r of reviews; track r.n) { <article class="review-row"><div class="stars" aria-hidden="true">★★★★★</div><p>“{{ r.t }}”</p><small>{{ r.n }} · {{ r.d }} · Demo review</small></article> }
    </section>
    <section class="section-in"><h2 class="h-display h-2">You may also like</h2><div class="grid-cards">@for (r of related(); track r.id) { <app-product-card [p]="r" (quick)="go(r.id)" /> }</div></section>
    <div class="sticky-bar"><div class="sticky-info"><b>{{ p().name }}</b><small>{{ sale() | bdt }} · {{ colour() }}{{ size() ? ' · Size ' + size() : ' · Choose a size' }}</small></div><button type="button" class="btn btn-gold" (click)="add(false)">Add to bag</button></div>
  </div></main>`
})
export class ProductComponent {
  private route = inject(ActivatedRoute); private pricing = inject(PricingService); private title = inject(Title);
  store = inject(StoreService); private ui = inject(UiService); private photos = inject(PhotoStore);
  pid = toSignal(this.route.paramMap.pipe(map((m) => m.get('id') ?? '')), { initialValue: '' });
  p = computed<Product>(() => productOf(this.pid()));
  colour = signal(''); size = signal(''); qty = signal(1); curLabel = signal('Front'); zoom = signal(false); openAcc = signal(0); err = signal('');
  reviews = DEMO_REVIEWS; max = Math.max;
  sale = computed(() => this.pricing.salePrice(this.p()));
  related = computed(() => DOLA.PRODUCTS.filter((x: Product) => x.id !== this.p().id && x.category === this.p().category).concat(DOLA.PRODUCTS.filter((x: Product) => x.id !== this.p().id && x.isBest)).filter((x: Product, i: number, a: Product[]) => a.indexOf(x) === i).slice(0, 4));
  views = computed(() => {
    const p = this.p(), c = this.colour() || p.imgColor; const out: { key: ViewKey; label: string; img?: string; exact: boolean; url?: string }[] = [];
    const extra = p.extraViews[c] ?? [];
    const urls = this.photos.urls();
    TABS.forEach((t) => {
      const same = t.key === 'front' ? [{ key: 'front' as ViewKey, label: 'Front', img: p.colorImgs[c] ?? p.img, exact: true }] : extra.filter((v) => v.key === t.key);
      if (!same.length) { out.push({ key: t.key, label: t.label, exact: false, url: urls[this.photos.key(p.id, c, t.key)] }); return; }
      same.forEach((v, i) => out.push({ key: t.key, label: same.length > 1 ? v.label : t.label, img: v.img, exact: v.exact, url: i === 0 ? urls[this.photos.key(p.id, c, t.key)] : undefined }));
    });
    return out;
  });
  cur = computed(() => this.views().find((v) => v.label === this.curLabel()) ?? this.views()[0]);
  stockNote = computed(() => { const n = this.size() && this.size() !== 'Custom Fit' ? this.p().stock[this.size()] : null;
    return this.size() === 'Custom Fit' ? 'Custom Fit adds ৳' + DOLA.customFitFee + ' and is made to your measurements in 7–14 working days.' :
      n == null ? 'Fit: ' + this.p().fitNote : n === 0 ? 'Sold out in this size.' : n <= 3 ? `Only ${n} left in size ${this.size()} (demo stock).` : `In stock (demo stock). Fit: ${this.p().fitNote}`; });
  acc = computed(() => [
    ['Delivery & fitting', this.p().madeToOrder ? 'Made to order in 7–14 working days after design approval. Home measurement ৳200 or free at the outlet.' : 'Ships in 1–3 working days. Inside Dhaka ৳80, outside ৳150, free over ৳5,000.'],
    ['Fabric & care', `${this.p().fabric}. ${this.p().care}`],
    ['Returns & alteration', 'Ready items: exchange within 3 days, unused with tags. Custom Fit: free alteration once within 7 days of delivery.']]);
  constructor() {
    effect(() => { const p = this.p(); this.colour.set(p.imgColor); this.size.set(''); this.qty.set(1); this.curLabel.set('Front'); this.err.set(''); this.title.setTitle(p.name + ' — Dola Fashion (demo)'); }, { allowSignalWrites: true });
  }
  setColour(c: string) { this.colour.set(c); this.curLabel.set('Front'); }
  go(id: string) { this.ui.go(['/product', id]); }
  pan(e: MouseEvent, el: HTMLElement) { if (!this.zoom()) return; const img = el.querySelector('img') as HTMLElement | null; if (!img) return; const r = el.getBoundingClientRect(); img.style.transformOrigin = `${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`; img.style.transform = 'scale(1.8)'; }
  unpan(el: HTMLElement) { const img = el.querySelector('img') as HTMLElement | null; if (img) img.style.transform = ''; }
  add(buy: boolean) {
    if (!this.size()) { this.err.set('Choose a size first.'); return; }
    this.err.set('');
    for (let i = 0; i < this.qty(); i++) this.store.addProduct(this.p().id, this.size(), this.colour(), i > 0);
    if (buy) this.ui.go(['/checkout']);
  }
  upload(e: Event) {
    const f = (e.target as HTMLInputElement).files?.[0]; if (!f) return;
    const v = this.cur(); const key = this.photos.key(this.p().id, this.colour(), v.key);
    this.photos.save(key, f); this.ui.toast('Photo added (demo)', 'Stored in this browser only');
    (e.target as HTMLInputElement).value = '';
  }
  removeUpload() { const v = this.cur(); this.photos.remove(this.photos.key(this.p().id, this.colour(), v.key)); }
}
