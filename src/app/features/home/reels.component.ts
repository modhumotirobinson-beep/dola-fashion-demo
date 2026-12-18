import { Component, HostListener, OnDestroy, OnInit, computed, inject, signal } from '@angular/core';
import { PicComponent } from '../../shared/pic.component';
import { HeadComponent } from '../../shared/head.component';
import { GoDirective } from '../../shared/directives';
import { BdtPipe } from '../../shared/bdt.pipe';
import { productOf } from '../../core/data/catalog';
import { PricingService } from '../../core/services/pricing.service';
import { StoreService } from '../../core/services/store.service';
import { UiService } from '../../core/services/ui.service';
import { REELS } from './home.data';

@Component({
  selector: 'app-reels', standalone: true, imports: [PicComponent, HeadComponent, GoDirective, BdtPipe],
  template: `
  <section class="section" id="reels"><div class="wrap">
    <app-head eyebrow="Reels" [center]="true" lead="Tap the centre reel to open the theatre. Swipe up or down inside to move between reels.">Small films, <span class="accent">real</span> movement.</app-head>
    <div class="reel-arc" #arc>
      @for (r of reels; track r.title; let i = $index) {
        <article class="reel-card" [class.playing]="i === idx() && playing()" [style.transform]="tf(i)" [style.opacity]="op(i)" [style.filter]="i === idx() ? 'none' : 'brightness(.7) saturate(.9)'"
          [style.zIndex]="10 - abs(i)" [style.pointerEvents]="abs(i) > 2 ? 'none' : 'auto'" tabindex="0" role="button" [attr.aria-label]="'Open reel: ' + r.title"
          (click)="i === idx() ? openTheatre() : set(i)" (keydown.enter)="i === idx() ? openTheatre() : set(i)">
          <app-pic [name]="r.img" [alt]="r.title" [w]="540" [h]="960" [eager]="true" /><span class="r-shade"></span>
          <span class="reel-play" aria-hidden="true"><svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg></span>
          <span class="reel-prog"><i></i></span>
          <span class="r-meta"><h4>{{ r.title }}</h4><p>{{ r.fabric }} · {{ price(r.pid) | bdt }}</p></span>
        </article>
      }
    </div>
    <div class="reel-nav">
      <button class="icon-btn" type="button" (click)="set(idx() - 1)" aria-label="Previous reel"><svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M15 5l-7 7 7 7" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg></button>
      <button class="btn btn-dark btn-sm" type="button" (click)="playing.set(!playing())">{{ playing() ? 'Pause' : 'Play' }}</button>
      <button class="icon-btn" type="button" (click)="set(idx() + 1)" aria-label="Next reel"><svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M9 5l7 7-7 7" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg></button>
    </div>
    <p class="fine-note center mt-12">Demo reels use still photographs — real short videos replace them at launch.</p>
  </div>

  <div class="theatre" [class.open]="theatre()" role="dialog" aria-modal="true" aria-label="Reel theatre">
    <div class="th-top"><span class="eyebrow gold-bright-t">Dola Reels</span>
      <div class="th-dots">@for (r of reels; track r.title; let i = $index) { <i [class.on]="i === idx()"></i> }</div>
      <button class="icon-btn" type="button" (click)="closeTheatre()" aria-label="Close theatre"><svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg></button></div>
    <div class="th-stage" (touchstart)="ts($event)" (touchend)="te($event)" (wheel)="wheel($event)">
      @for (r of reels; track r.title; let i = $index) {
        <div class="th-slide" [style.transform]="'translateY(' + ((i - idx()) * 100) + '%)'" [style.opacity]="i === idx() ? 1 : 0"><app-pic [name]="r.img" [alt]="r.title" [w]="540" [h]="960" /></div>
      }
    </div>
    <div class="th-nav"><button class="icon-btn" type="button" (click)="set(idx() - 1)" aria-label="Previous reel"><svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M5 15l7-7 7 7" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg></button>
      <button class="icon-btn" type="button" (click)="set(idx() + 1)" aria-label="Next reel"><svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M5 9l7 7 7-7" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg></button></div>
    <div class="th-meta"><div><h3>{{ cur().title }}</h3><p class="th-sub-note">{{ cur().fabric }} · {{ price(cur().pid) | bdt }}</p></div>
      <div class="row-wrap"><button class="btn btn-ghost on-dark" type="button" (click)="store.addProduct(cur().pid)">Add to bag</button>
        <a class="btn btn-gold" [go]="['/book']" (click)="closeTheatre()">Book this look</a></div></div>
  </div></section>`
})
export class ReelsComponent implements OnInit, OnDestroy {
  store = inject(StoreService); private pricing = inject(PricingService); private ui = inject(UiService);
  reels = REELS; idx = signal(2); playing = signal(true); theatre = signal(false); arcW = signal(900);
  cur = computed(() => this.reels[this.idx()]);
  private timer: any; private y0 = 0; private wheelT = 0;
  price(pid: string) { return this.pricing.salePrice(productOf(pid)); }
  off(i: number) { let o = i - this.idx(); const n = this.reels.length; if (o > 2) o -= n; if (o < -2) o += n; return o; }
  abs(i: number) { return Math.abs(this.off(i)); }
  op(i: number) { const a = this.abs(i); return a > 2 ? '0' : String(1 - a * 0.24); }
  tf(i: number) {
    const o = this.off(i), a = Math.abs(o), w = typeof innerWidth === 'number' ? Math.min(innerWidth, 1200) : 900;
    const card = Math.min(250, w * 0.58), P = 1200, D = 170, sc2 = 1 - 2 * 0.06, p2 = P / (P + D * 2);
    const step = Math.max(46, (w / 2 - 4) / (2 * p2) - (card * sc2) / 4);
    if (this.ui.reduced) return `translate(-50%,-50%) translateX(${Math.round(o * step)}px) scale(${1 - a * 0.05})`;
    return `translate(-50%,-50%) translateX(${Math.round(o * step)}px) translateZ(${-a * D}px) rotateY(${o * -19}deg) scale(${1 - a * 0.06})`;
  }
  ngOnInit() { this.timer = setInterval(() => { if (this.playing() && !this.theatre() && !document.hidden) this.set(this.idx() + 1); }, 9000); }
  ngOnDestroy() { clearInterval(this.timer); document.body.style.overflow = ''; }
  set(i: number) { this.idx.set((i + this.reels.length) % this.reels.length); }
  openTheatre() { this.theatre.set(true); document.body.style.overflow = 'hidden'; }
  closeTheatre() { this.theatre.set(false); document.body.style.overflow = ''; }
  ts(e: TouchEvent) { this.y0 = e.touches[0].clientY; }
  te(e: TouchEvent) { const d = e.changedTouches[0].clientY - this.y0; if (Math.abs(d) > 50) this.set(this.idx() + (d < 0 ? 1 : -1)); }
  wheel(e: WheelEvent) { e.preventDefault(); const t = Date.now(); if (t - this.wheelT < 500) return; this.wheelT = t; this.set(this.idx() + (e.deltaY > 0 ? 1 : -1)); }
  @HostListener('document:keydown', ['$event']) key(e: KeyboardEvent) {
    if (!this.theatre()) return;
    if (e.key === 'Escape') this.closeTheatre(); if (e.key === 'ArrowDown') this.set(this.idx() + 1); if (e.key === 'ArrowUp') this.set(this.idx() - 1);
  }
}
