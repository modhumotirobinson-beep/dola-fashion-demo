import { AfterViewInit, Component, ElementRef, OnDestroy, ViewChild, inject, signal } from '@angular/core';
import { PicComponent } from '../../shared/pic.component';
import { HeadComponent } from '../../shared/head.component';
import { GoDirective, RevealDirective } from '../../shared/directives';
import { BdtPipe } from '../../shared/bdt.pipe';
import { DOLA, designOf, fabricOf, productOf } from '../../core/data/catalog';
import { PricingService } from '../../core/services/pricing.service';
import { StoreService } from '../../core/services/store.service';
import { FILM_L, FILM_R, MUSE_WORDS } from './home.data';

@Component({
  selector: 'app-muse', standalone: true, imports: [PicComponent, HeadComponent, GoDirective, RevealDirective, BdtPipe],
  template: `
  <section class="section section--black muse-zone" id="muse"><div class="wrap">
    <app-head eyebrow="The Muse Arc" lead="Six muses to begin with. Drag the row, pause on a drape, add it to your bag.">Loved pieces, <span class="accent">fitted</span> to you.</app-head>
    <div #row class="muse-row" [class.can-scroll]="true" (pointerdown)="down($event)" (pointermove)="move($event)" (pointerup)="up()" (pointercancel)="up()">
      @for (m of muses; track m.key; let i = $index) {
        <article class="muse-card rv">
          <app-pic [name]="m.img" [alt]="m.name" [w]="720" [h]="936" [eager]="i < 4" />
          <span class="muse-num">0{{ i + 1 }}</span>
          <div class="muse-in"><h3>{{ m.name }}</h3><p>{{ m.note }}</p>
            <div class="muse-row2"><span class="price">{{ m.from ? 'from ' : '' }}{{ m.price | bdt }}</span>
              <button class="btn btn-gold btn-sm" type="button" (click)="add(m)">Add to cart</button></div></div>
        </article>
      }
    </div>
    <div class="muse-foot"><a class="cart-pill" [go]="['/bag']">View cart <span class="cp-n">{{ store.count() }}</span></a>
      <a class="btn btn-ghost on-dark" [go]="['/designs']">All 12 designs</a></div>
  </div>
  <div class="muse-rule rv" aria-hidden="true"><span class="mr-line"></span>
    @for (w of words; track w; let l = $last) { <span class="mr-word">{{ w }}</span>@if (!l) { <span class="mr-star">✦</span> } }
    <span class="mr-line"></span></div>
  </section>

  <section class="section section--black" id="film"><div class="wrap">
    <app-head eyebrow="The Muse Film" [center]="true" lead="A short look inside the atelier — cloth, thread and the hands that finish every seam.">Watch it <span class="accent">move</span>.</app-head>
    <div class="film-grid">
      <div class="film-col" aria-hidden="true"><div class="fc-track">@for (n of filmL; track $index) { <app-pic [name]="n" alt="Atelier moment" [w]="360" [h]="480" /> }</div></div>
      <div class="film-frame rv"><span class="corner-b" aria-hidden="true"></span>
        <div class="film-stage">
          <app-pic name="film-frame" alt="Hands sewing embroidered fabric at the Dola atelier" [w]="1280" [h]="720" [eager]="true" />
          <video #vid muted loop playsinline preload="none" poster="assets/img/film-frame.webp"><source src="assets/img/film.mp4" type="video/mp4"></video>
          <div class="film-ui">
            <button class="sound-pill" type="button" [class.live]="sound()" [attr.aria-pressed]="sound()" (click)="toggleSound()"><span class="bars"><i></i><i></i><i></i></span> {{ sound() ? 'Sound on' : 'Sound off' }}</button>
            <a class="btn btn-gold btn-sm" [go]="['/book']">Book your fitting</a>
          </div>
        </div>
      </div>
      <div class="film-col rev" aria-hidden="true"><div class="fc-track">@for (n of filmR; track $index) { <app-pic [name]="n" alt="Atelier moment" [w]="360" [h]="480" /> }</div></div>
    </div>
  </div></section>`
})
export class MuseComponent implements AfterViewInit, OnDestroy {
  store = inject(StoreService); private pricing = inject(PricingService);
  words = MUSE_WORDS; filmL = [...FILM_L, ...FILM_L]; filmR = [...FILM_R, ...FILM_R];
  @ViewChild('row') row!: ElementRef<HTMLElement>;
  @ViewChild('vid') vid!: ElementRef<HTMLVideoElement>;
  sound = signal(false);
  private io?: IntersectionObserver; private dx: number | null = null; private sl = 0;
  muses = [
    ...[DOLA.DESIGNS[0], null, DOLA.DESIGNS[4], null, DOLA.DESIGNS[8], null].map((d, i) => {
      if (d) return { key: d.id, kind: 'design', id: d.id, img: d.img, name: d.name, note: fabricOf(d.defaultFabricId).name + ' · made to measure', price: this.pricing.designCardPrice(d.id), from: true };
      const p = productOf(['maharani', 'noor', 'aranya'][(i - 1) / 2]);
      return { key: p.id, kind: 'product', id: p.id, img: p.img, name: p.name, note: p.fabric, price: this.pricing.salePrice(p), from: false };
    })
  ];
  add(m: any) { m.kind === 'design' ? this.store.addDesign(m.id) : this.store.addProduct(m.id); }
  down(e: PointerEvent) { if (e.pointerType !== 'mouse' || (e.target as HTMLElement).closest('button,a')) return; this.dx = e.clientX; this.sl = this.row.nativeElement.scrollLeft; this.row.nativeElement.setPointerCapture(e.pointerId); }
  move(e: PointerEvent) { if (this.dx != null) this.row.nativeElement.scrollLeft = this.sl - (e.clientX - this.dx); }
  up() { this.dx = null; }
  ngAfterViewInit() {
    if (typeof IntersectionObserver === 'undefined') return;
    this.io = new IntersectionObserver((es) => es.forEach((e) => {
      const v = this.vid?.nativeElement; if (!v) return;
      if (e.isIntersecting) { v.preload = 'auto'; v.classList.add('ready'); v.play()?.catch(() => {}); } else v.pause();
    }), { threshold: 0.35 });
    if (this.vid) this.io.observe(this.vid.nativeElement);
  }
  toggleSound() { const v = this.vid.nativeElement; this.sound.update((s) => !s); v.muted = !this.sound(); }
  ngOnDestroy() { this.io?.disconnect(); }
}
