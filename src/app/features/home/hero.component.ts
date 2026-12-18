import { AfterViewInit, Component, ElementRef, OnDestroy, ViewChild, inject, signal } from '@angular/core';
import { GoDirective, RevealDirective, SplitDirective } from '../../shared/directives';
import { UiService } from '../../core/services/ui.service';
import { TICKER } from './home.data';

/** Hero: logo reveal → curtain video → showroom loop (office v7 sequence), with the agreed headline, CTAs and trust badges. */
@Component({
  selector: 'app-hero',
  standalone: true,
  imports: [GoDirective, RevealDirective, SplitDirective],
  template: `
  <section #hero class="hero" [class.hero-intro]="intro()" [class.revealed]="revealed()" [class.showroom-on]="showroom()" id="hero" aria-label="Dola Fashion introduction">
    <div class="hero-media"><span class="imgbox">
      <img src="assets/img/hero-curtain-poster.webp" alt="Ivory and gold curtains opening onto the Dola Fashion boutique" width="1280" height="720" fetchpriority="high" decoding="async">
      <video #cv id="hero-curtain-video" muted playsinline preload="none" poster="assets/img/hero-curtain-poster.webp" aria-hidden="true">
        <source src="assets/img/hero-curtain.webm" type="video/webm"><source src="assets/img/hero-curtain.mp4" type="video/mp4">
      </video>
      <video #sv id="hero-showroom-video" muted loop playsinline preload="none" poster="assets/img/hero-showroom-poster.webp" aria-hidden="true">
        <source src="assets/img/hero-showroom.webm" type="video/webm"><source src="assets/img/hero-showroom.mp4" type="video/mp4">
      </video>
    </span></div>
    <div class="hero-shade"></div><div class="jamdani-drift" aria-hidden="true"></div>
    <span class="word-ghost hero-ghost" lang="bn" aria-hidden="true">ঢাকা</span>
    <div class="hero-logo" aria-hidden="true"><img src="assets/img/logo-dark.png" alt="" width="600" height="170" decoding="async"><span class="hero-logo-shine"></span></div>
    <span class="demo-tag">Demo imagery</span>
    <div class="hero-chapters" aria-hidden="true">
      @for (c of chapters; track c.n; let i = $index) { <span class="hc" [class.on]="i === chap()"><b>{{ c.n }}</b>{{ c.t }}</span> }
    </div>
    @if (needsPlay()) { <button type="button" class="hero-play" (click)="startPlay()" aria-label="Play hero video"><span class="hp-tri" aria-hidden="true"></span>Play</button> }

    <div class="hero-in"><div class="hero-copy">
      <span class="eyebrow rv">Dhaka · Made to measure</span>
      <h1 class="h-display h-hero rv" data-split>Your <span class="accent">Perfect Fit</span>, Designed Around You.</h1>
      <p class="lead rv">Discover personalized fashion with professional home measurement and beautifully crafted outfits designed exclusively for you.</p>
      <div class="hero-ctas rv">
        <a class="btn btn-gold" [go]="['/book']">BOOK HOME MEASUREMENT <span class="arr">→</span></a>
        <a class="btn btn-ghost on-dark" [go]="['/shop']">SHOP COLLECTION</a>
      </div>
      <div class="hero-stats hs-3 rv" aria-label="Why Dola">
        <div><span>Starts from</span><b>৳500</b></div>
        <div><span>Serving</span><b>8 Dhaka Areas</b></div>
        <div><span>Flagship Outlet at</span><b>Jamuna Future Park</b></div>
      </div>
    </div></div>
    <div class="scroll-cue" aria-hidden="true"><span>Scroll</span><span class="line"></span></div>
    <div class="ticker" aria-hidden="true"><div class="ticker-track">
      @for (w of ticker; track $index) { <span>{{ w }}</span> }
    </div></div>
  </section>`
})
export class HeroComponent implements AfterViewInit, OnDestroy {
  private ui = inject(UiService);
  @ViewChild('cv') cv!: ElementRef<HTMLVideoElement>;
  @ViewChild('sv') sv!: ElementRef<HTMLVideoElement>;
  ticker = [...TICKER, ...TICKER];
  chapters = [{ n: '01', t: 'Measured at home' }, { n: '02', t: 'Cut by hand' }, { n: '03', t: 'Sewn in Dhaka' }, { n: '04', t: 'Fitted to you' }];
  intro = signal(true); revealed = signal(false); showroom = signal(false); needsPlay = signal(false); chap = signal(0);
  private timers: any[] = [];

  ngAfterViewInit() {
    const lowData = !!((navigator as any).connection?.saveData);
    if (this.ui.reduced || lowData) { this.intro.set(false); this.revealed.set(true); this.needsPlay.set(true); return; }
    this.run();
    this.timers.push(setInterval(() => { if (this.revealed()) this.chap.update((c) => (c + 1) % 4); }, 4200));
  }
  private toShowroom() {
    if (this.showroom()) return;
    this.showroom.set(true);
    const s = this.sv?.nativeElement, c = this.cv?.nativeElement;
    if (s) { s.classList.add('ready'); s.play()?.catch(() => {}); }
    if (c) this.timers.push(setTimeout(() => { try { c.pause(); } catch { /* */ } c.classList.remove('ready'); }, 1200));
  }
  private run() {
    const c = this.cv?.nativeElement, s = this.sv?.nativeElement;
    if (!c) { this.revealed.set(true); this.toShowroom(); return; }
    c.preload = 'auto'; if (s) { s.preload = 'auto'; s.load(); }
    c.addEventListener('canplay', () => {
      c.classList.add('ready'); c.play()?.catch(() => this.toShowroom());
      this.timers.push(setTimeout(() => this.revealed.set(true), 3250), setTimeout(() => this.toShowroom(), 7400));
    }, { once: true });
    c.addEventListener('ended', () => this.toShowroom());
    c.addEventListener('error', () => { this.revealed.set(true); this.toShowroom(); }, true);
    c.load();
    /* never trap the visitor behind a stalled intro */
    this.timers.push(setTimeout(() => { if (!this.revealed()) this.revealed.set(true); }, 5000), setTimeout(() => { if (!this.showroom()) this.toShowroom(); }, 9000));
  }
  startPlay() { this.needsPlay.set(false); this.intro.set(true); this.revealed.set(false); this.run(); }
  ngOnDestroy() { this.timers.forEach((t) => { clearTimeout(t); clearInterval(t); }); }
}
