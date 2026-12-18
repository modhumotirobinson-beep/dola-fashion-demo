import { AfterViewInit, Component, ElementRef, HostListener, OnDestroy, ViewChild, computed, inject, signal } from '@angular/core';
import { PicComponent } from '../../shared/pic.component';
import { HeadComponent } from '../../shared/head.component';
import { OdoComponent } from '../../shared/odo.component';
import { BdtPipe } from '../../shared/bdt.pipe';
import { productOf } from '../../core/data/catalog';
import { PricingService } from '../../core/services/pricing.service';
import { StoreService } from '../../core/services/store.service';
import { UiService } from '../../core/services/ui.service';
import { LOOKS } from './home.data';

@Component({
  selector: 'app-look', standalone: true, imports: [PicComponent, HeadComponent, OdoComponent, BdtPipe],
  template: `
  <section class="section section--white" id="look"><div class="wrap">
    <app-head eyebrow="Try the Look" lead="Drag the parade. Tap a numbered point to see each piece, its price, and the full-look saving.">One look, every <span class="accent">price</span> shown.</app-head>
    <div class="look-wrap">
      <div>
        <div class="parade" id="parade">
          <div #track class="parade-track" [class.dragging]="dragging" (pointerdown)="down($event)" (pointermove)="move($event)" (pointerup)="up($event)" (pointercancel)="up($event)" (scroll)="onScroll()">
            @for (lk of looks; track lk.name; let i = $index) {
              <article #card class="parade-card" [class.on]="i === idx()" (click)="pick(i)">
                <app-pic [name]="lk.img" [alt]="lk.name" [w]="720" [h]="960" [eager]="i < 2" />
                <span class="look-name">{{ lk.name }}</span>
                @for (it of lk.items; track it.pid; let j = $index) {
                  @if (!it.off) {
                    <button class="hotspot" type="button" [class.on]="i === idx() && hl() === j" [style.left.%]="it.x" [style.top.%]="it.y"
                      [attr.aria-label]="name(it.pid) + ', ' + price(it.pid)" (click)="hotspot(i, j); $event.stopPropagation()">{{ j + 1 }}</button>
                  }
                }
              </article>
            }
          </div>
          <div class="parade-nav">
            <button class="icon-btn" type="button" (click)="pick(idx() - 1)" aria-label="Previous look"><svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M15 5l-7 7 7 7" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg></button>
            <span class="parade-count">{{ idx() + 1 }} / {{ looks.length }}</span>
            <button class="icon-btn" type="button" (click)="pick(idx() + 1)" aria-label="Next look"><svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M9 5l7 7-7 7" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg></button>
          </div>
          <div class="parade-dots">@for (l of looks; track l.name; let k = $index) { <i [class.on]="k === idx()" (click)="pick(k)"></i> }</div>
        </div>
      </div>
      <aside class="look-panel" aria-live="polite">
        <span class="eyebrow">In this look</span><h3>{{ look().name }}</h3>
        @for (x of rows(); track x.pid; let j = $index) {
          <div class="look-row" [class.hl]="hl() === j" (mouseenter)="hl.set(j)" (mouseleave)="hl.set(-1)">
            <button type="button" class="lr-n" (click)="hl.set(j)" [attr.aria-label]="'Highlight piece ' + (j + 1) + ': ' + x.name">{{ j + 1 }}</button>
            <span class="thumb"><app-pic [name]="x.img" [alt]="''" [w]="52" [h]="62" [tag]="null" /></span>
            <span class="lr-name">{{ x.name }}</span><span class="lr-price">{{ x.price | bdt }}</span>
            <button class="mini-btn" type="button" [class.is-on]="store.inWishlist(x.pid)" (click)="store.toggleWish(x.pid)" [attr.aria-label]="'Save ' + x.name + ' to wishlist'">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.4A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg></button>
            <button class="mini-btn" type="button" (click)="store.addProduct(x.pid)" [attr.aria-label]="'Add ' + x.name + ' to bag'"><svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg></button>
          </div>
        }
        @if (totals().save) { <div class="look-row bundle-row"><span class="lr-name flex1">Bundle saving (−5%)</span><span class="save-note">−{{ totals().save | bdt }}</span></div> }
        <div class="look-total"><span>Complete the look</span><span class="lt-nums">@if (totals().save) { <s>{{ totals().sum | bdt }}</s> }<b><app-odo [value]="totals().total" /></b></span></div>
        <p class="fine-note">Pieces {{ totals().sum | bdt }}@if (totals().save) { · you save {{ totals().save | bdt }} as a bundle }. Demo prices from the shop list.</p>
        <button class="btn btn-gold w-full" type="button" (click)="addAll()">Add full look to bag</button>
      </aside>
    </div>
  </div></section>`
})
export class LookComponent implements AfterViewInit, OnDestroy {
  store = inject(StoreService); private pricing = inject(PricingService); private ui = inject(UiService);
  looks = LOOKS; idx = signal(0); hl = signal(-1);
  @ViewChild('track') track!: ElementRef<HTMLElement>;
  dragging = false; private dragX: number | null = null; private moved = 0; private base = 0; private rt: any;
  look = computed(() => this.looks[this.idx()]);
  rows = computed(() => this.look().items.map((it) => { const p = productOf(it.pid); return { pid: it.pid, name: p.name, price: this.pricing.salePrice(p), img: p.img }; }));
  totals = computed(() => {
    const r = this.rows(); const sum = r.reduce((a, x) => a + x.price, 0);
    const save = this.pricing.bundleSave(r.map((x) => x.pid));
    return { sum, save, total: sum - save };
  });
  name(pid: string) { return productOf(pid).name; }
  price(pid: string) { return '৳' + this.pricing.salePrice(productOf(pid)).toLocaleString('en-IN'); }
  private snap() { return matchMedia('(max-width: 640px)').matches; }
  ngAfterViewInit() { setTimeout(() => this.center(false), 60); setTimeout(() => this.center(false), 700); }
  ngOnDestroy() { clearTimeout(this.rt); }
  @HostListener('window:resize') onResize() { clearTimeout(this.rt); this.rt = setTimeout(() => this.center(false), 150); }
  private cards() { return Array.from(this.track.nativeElement.querySelectorAll<HTMLElement>('.parade-card')); }
  center(animate = true) {
    const t = this.track?.nativeElement; const card = this.cards()[this.idx()]; if (!t || !card) return;
    const target = card.offsetLeft - (t.clientWidth - card.offsetWidth) / 2;
    if (this.snap()) { t.style.transform = ''; t.scrollTo({ left: Math.max(0, Math.min(t.scrollWidth - t.clientWidth, target)), behavior: animate && !this.ui.reduced ? 'smooth' : 'auto' }); }
    else { if (t.scrollLeft) t.scrollLeft = 0; t.style.transform = `translateX(${-target}px)`; }
  }
  pick(i: number, fromScroll = false) {
    this.idx.set((i + this.looks.length) % this.looks.length); this.hl.set(-1);
    if (!fromScroll) this.center();
  }
  hotspot(i: number, j: number) { if (i !== this.idx()) this.pick(i); this.hl.set(j); }
  down(e: PointerEvent) {
    if (this.snap() || (e.target as HTMLElement).closest('button')) return;
    this.dragX = e.clientX; this.moved = 0;
    const m = /translateX\((-?[\d.]+)px\)/.exec(this.track.nativeElement.style.transform || ''); this.base = m ? parseFloat(m[1]) : 0;
    this.dragging = true; this.track.nativeElement.setPointerCapture(e.pointerId);
  }
  move(e: PointerEvent) { if (this.dragX == null) return; this.moved = e.clientX - this.dragX; this.track.nativeElement.style.transform = `translateX(${this.base + this.moved}px)`; }
  up(e: PointerEvent) {
    if (this.dragX == null) return; this.dragging = false;
    if (Math.abs(this.moved) > 46) this.pick(this.idx() + (this.moved < 0 ? 1 : -1));
    else {
      const el = document.elementFromPoint(e.clientX, e.clientY)?.closest('.parade-card') as HTMLElement | null;
      const k = el ? this.cards().indexOf(el) : -1; this.pick(k >= 0 ? k : this.idx());
    }
    this.dragX = null;
  }
  private raf = 0;
  onScroll() {
    if (!this.snap() || this.raf) return;
    this.raf = requestAnimationFrame(() => {
      this.raf = 0; const t = this.track.nativeElement; const c = t.scrollLeft + t.clientWidth / 2; let best = this.idx(), bd = Infinity;
      this.cards().forEach((el, k) => { const d = Math.abs(el.offsetLeft + el.offsetWidth / 2 - c); if (d < bd) { bd = d; best = k; } });
      if (best !== this.idx()) this.pick(best, true);
    });
  }
  addAll() {
    this.rows().forEach((r) => this.store.addProduct(r.pid, 'M', undefined, true));
    this.ui.toast('Full look added', `${this.rows().length} pieces · ${this.look().name}`);
  }
}
