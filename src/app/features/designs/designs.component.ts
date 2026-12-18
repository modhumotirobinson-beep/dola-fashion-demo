import { Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { HeadComponent } from '../../shared/head.component';
import { PicComponent } from '../../shared/pic.component';
import { GoDirective, RevealDirective } from '../../shared/directives';
import { BdtPipe } from '../../shared/bdt.pipe';
import { DOLA } from '../../core/data/catalog';
import { Design } from '../../core/models';
import { PricingService } from '../../core/services/pricing.service';
import { StoreService } from '../../core/services/store.service';

@Component({
  selector: 'app-designs', standalone: true, imports: [HeadComponent, PicComponent, GoDirective, RevealDirective, BdtPipe],
  template: `
  <main class="page" data-page="designs"><div class="wrap">
    <app-head [level]="1" eyebrow="Design gallery" lead="Every card shows the full from-price: stitching + fabric + design. The booking total always matches.">Designs to <span class="accent">make yours</span></app-head>
    <div class="filter-bar">
      <div class="chip-row">@for (c of cats; track c) { <button type="button" class="chip" [class.is-on]="cat() === c" (click)="cat.set(c)">{{ c }} <span class="n">{{ count(c) }}</span></button> }</div>
      <div class="filter-selects">
        <select class="input" aria-label="Filter by style" (change)="style.set($any($event.target).value)"><option value="All">All styles</option>@for (s of styles; track s) { <option [value]="s" [selected]="style() === s">{{ s }}</option> }</select>
        <select class="input" aria-label="Filter by occasion" (change)="occasion.set($any($event.target).value)"><option value="All">All occasions</option>@for (s of occasions; track s) { <option [value]="s" [selected]="occasion() === s">{{ s }}</option> }</select>
        <select class="input" aria-label="Filter by fabric" (change)="fabric.set($any($event.target).value)"><option value="All">All fabrics</option>@for (s of fabrics; track s) { <option [value]="s" [selected]="fabric() === s">{{ s }}</option> }</select>
        <button type="button" class="btn btn-ghost btn-sm" (click)="clear()">Clear filters</button>
      </div>
    </div>
    <p class="result-count">{{ list().length }} designs</p>
    @if (list().length) {
      <div class="grid-cards">
        @for (d of list(); track d.id) {
          <article class="card d-card rv">
            <div class="p-media"><a [go]="['/book']" [goQ]="{ design: d.id }" [attr.aria-label]="'Order ' + d.name"><app-pic [name]="d.img" [alt]="d.name" cls="p-img" [w]="600" [h]="780" [tag]="null" /></a>
              <span class="badge-stack"><span class="badge badge-new">{{ d.id }}</span></span></div>
            <div class="p-body"><small class="p-cat">{{ d.category }} · {{ d.occasion }}</small>
              <h3 class="p-name">{{ d.name }}</h3>
              <p class="p-sub">{{ d.fabric }} · {{ d.color }} · {{ d.style }}</p>
              <div class="p-price"><span class="price">from {{ price(d.id) | bdt }}</span></div>
              <small class="price-note">Stitching {{ m(d.id).stitching | bdt }} + fabric {{ m(d.id).fabricCost | bdt }}{{ m(d.id).premium > 0 ? ' + design ' + fmt(m(d.id).premium) : '' }}</small>
              <div class="card-actions"><a class="btn btn-gold btn-sm" [go]="['/book']" [goQ]="{ design: d.id }">Order this design</a>
                <button type="button" class="btn btn-ghost btn-sm" (click)="store.addDesign(d.id)">Add to bag</button></div>
            </div>
          </article>
        }
      </div>
    } @else { <p class="empty">No designs match these filters. <button type="button" class="link-btn" (click)="clear()">Clear filters</button></p> }
    <p class="fine-note mt-16">Design pictures are the client's supplied photographs; each design carries a unique Design ID that follows it into booking and production.</p>
  </div></main>`
})
export class DesignsComponent {
  private route = inject(ActivatedRoute); private pricing = inject(PricingService); store = inject(StoreService);
  all: Design[] = DOLA.DESIGNS;
  cats = ['All', 'Three Piece', 'Kurti', 'Dress', 'Bridal', 'Other Custom Outfit'];
  styles = [...new Set(this.all.map((d) => d.style))]; occasions = [...new Set(this.all.map((d) => d.occasion))]; fabrics = [...new Set(this.all.map((d) => d.fabric))];
  cat = signal('All'); style = signal('All'); occasion = signal('All'); fabric = signal('All');
  list = computed(() => this.all.filter((d) => (this.cat() === 'All' || d.category === this.cat()) && (this.style() === 'All' || d.style === this.style()) && (this.occasion() === 'All' || d.occasion === this.occasion()) && (this.fabric() === 'All' || d.fabric === this.fabric())));
  constructor() { const o = this.route.snapshot.queryParamMap.get('occasion'); const c = this.route.snapshot.queryParamMap.get('cat'); if (o) this.occasion.set(o); if (c) this.cat.set(c); }
  count(c: string) { return c === 'All' ? this.all.length : this.all.filter((d) => d.category === c).length; }
  m(id: string) { return this.pricing.outfit({ designId: id }); }
  price(id: string) { return this.m(id).unit; }
  fmt(n: number) { return '৳' + n.toLocaleString('en-IN'); }
  clear() { this.cat.set('All'); this.style.set('All'); this.occasion.set('All'); this.fabric.set('All'); }
}
