import { Component, OnDestroy, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { PicComponent } from '../../shared/pic.component';
import { ProductCardComponent } from '../../shared/product-card.component';
import { GoDirective, RevealDirective } from '../../shared/directives';
import { BdtPipe } from '../../shared/bdt.pipe';
import { DOLA } from '../../core/data/catalog';
import { Design, Product } from '../../core/models';
import { PricingService } from '../../core/services/pricing.service';
import { StoreService } from '../../core/services/store.service';
import { UiService } from '../../core/services/ui.service';

interface Col { key: string; title: string; orderBy: string; hero: string; note: string; blurb: string; }
const COLS: Col[] = [
  { key: 'eid', title: 'Eid Collection', orderBy: '2027-03-05', hero: 'mood-eid', blurb: 'Festive three pieces, gowns and kurtis for Eid visiting.', note: 'Demo order-by date for this prototype.' },
  { key: 'boishakh', title: 'Pohela Boishakh Collection', orderBy: '2027-04-05', hero: 'mood-boishakh', blurb: 'Block prints and bright cottons for the first day of the year.', note: 'Demo order-by date for this prototype.' },
  { key: 'wedding', title: 'Wedding & Bridal Collection', orderBy: '2027-05-20', hero: 'mood-wedding', blurb: 'Bridal and reception outfits. 50% advance starts production.', note: 'Demo date; bridal pieces need 4–6 weeks.' }
];

@Component({
  selector: 'app-collections', standalone: true, imports: [PicComponent, ProductCardComponent, GoDirective, RevealDirective, BdtPipe, RouterLink],
  template: `
  <main class="page" data-page="collections"><div class="wrap">
    <div class="collection-hero rv"><div class="collection-media"><app-pic [name]="c().hero" [alt]="c().title" cls="hero-img" [w]="1400" [h]="900" [eager]="true" /></div>
      <div class="collection-copy"><span class="eyebrow">Collection</span><h1 class="h-display h-1">{{ c().title }}</h1>
        <p class="lead">{{ c().blurb }} Order by <b>{{ orderLabel() }}</b>: {{ days() >= 0 ? days() + ' days left' : 'demo date passed' }}. {{ c().note }}</p>
        <div class="countdown" role="timer" aria-label="Time left to order">
          <span class="cd-cell"><b>{{ parts().d }}</b><small>days</small></span><span class="cd-cell"><b>{{ parts().h }}</b><small>hours</small></span><span class="cd-cell"><b>{{ parts().m }}</b><small>minutes</small></span><span class="cd-cell"><b>{{ parts().s }}</b><small>seconds</small></span></div>
        <div class="card-actions"><a class="btn btn-gold" [go]="['/book']">Book measurement</a><a class="btn btn-ghost" [go]="['/designs']">See designs</a></div></div></div>
    <div class="chip-row collection-tabs" role="tablist">@for (x of cols; track x.key) { <a class="chip" role="tab" [class.is-on]="x.key === c().key" [attr.aria-selected]="x.key === c().key" [routerLink]="['/collections']" [queryParams]="{ kind: x.key }">{{ x.title }}</a> }</div>
    <section class="section-in"><h2 class="h-display h-2">Pieces for {{ c().title }}</h2>
      @if (prods().length) { <div class="grid-cards">@for (p of prods(); track p.id) { <app-product-card [p]="p" (quick)="ui.go(['/product', $event.id])" /> }</div> } @else { <p class="empty">No ready pieces yet — see the designs below and order made-to-measure.</p> }</section>
    <section class="section-in"><h2 class="h-display h-2">Designs to make yours</h2>
      <div class="grid-cards">@for (d of dsns(); track d.id) {
        <article class="card d-card rv"><div class="p-media"><a [go]="['/book']" [goQ]="{ design: d.id }" [attr.aria-label]="'Order ' + d.name"><app-pic [name]="d.img" [alt]="d.name" cls="p-img" [w]="600" [h]="780" [tag]="null" /></a><span class="badge-stack"><span class="badge badge-new">{{ d.id }}</span></span></div>
          <div class="p-body"><small class="p-cat">{{ d.category }} · {{ d.occasion }}</small><h3 class="p-name">{{ d.name }}</h3><div class="p-price"><span class="price">from {{ price(d.id) | bdt }}</span></div>
            <div class="card-actions"><a class="btn btn-gold btn-sm" [go]="['/book']" [goQ]="{ design: d.id }">Order this design</a><button type="button" class="btn btn-ghost btn-sm" (click)="store.addDesign(d.id)">Add to bag</button></div></div></article> }</div></section>
  </div></main>`
})
export class CollectionsComponent implements OnDestroy {
  ui = inject(UiService); store = inject(StoreService); private pricing = inject(PricingService); cols = COLS;
  private q = toSignal(inject(ActivatedRoute).queryParamMap, { requireSync: false });
  now = signal(Date.now()); private t = setInterval(() => this.now.set(Date.now()), 1000);
  c = computed(() => COLS.find((x) => x.key === this.q()?.get('kind')) ?? COLS[0]);
  diff = computed(() => Math.max(0, new Date(this.c().orderBy + 'T23:59:59').getTime() - this.now()));
  days = computed(() => Math.floor((new Date(this.c().orderBy + 'T23:59:59').getTime() - this.now()) / 864e5));
  orderLabel = computed(() => new Date(this.c().orderBy + 'T12:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }));
  parts = computed(() => { const d = this.diff(); return { d: Math.floor(d / 864e5), h: Math.floor(d / 36e5) % 24, m: Math.floor(d / 6e4) % 60, s: Math.floor(d / 1e3) % 60 }; });
  prods = computed<Product[]>(() => (DOLA.PRODUCTS as Product[]).filter((p) => {
    const k = this.c().key;
    if (k === 'eid') return p.category === 'Three Piece' || p.collection === 'Eid';
    if (k === 'boishakh') return p.collection === 'Pohela Boishakh' || /cotton|voile|linen/i.test(p.fabric || '') || p.category === 'Kurti';
    return p.category === 'Custom Outfits';
  }));
  dsns = computed<Design[]>(() => (DOLA.DESIGNS as Design[]).filter((d) => {
    const k = this.c().key;
    if (k === 'eid') return d.occasion === 'Eid' || d.category === 'Three Piece';
    if (k === 'boishakh') return d.occasion === 'Festival' || /cotton|linen/i.test(d.fabric || '') || d.category === 'Kurti';
    return d.bridal || d.occasion === 'Wedding';
  }));
  price(id: string) { return this.pricing.outfit({ designId: id }).unit; }
  ngOnDestroy() { clearInterval(this.t); }
}
