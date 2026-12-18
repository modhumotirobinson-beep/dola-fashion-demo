import { AfterViewInit, Component, ElementRef, OnDestroy, QueryList, ViewChildren, inject, signal } from '@angular/core';
import { PicComponent } from '../../shared/pic.component';
import { HeadComponent } from '../../shared/head.component';
import { GoDirective, RevealDirective } from '../../shared/directives';
import { CHAPTERS } from './home.data';

@Component({
  selector: 'app-story', standalone: true, imports: [PicComponent, HeadComponent, GoDirective, RevealDirective],
  template: `
  <section class="section section--white" id="story" data-thread-zone>
    <div class="ghost-word" aria-hidden="true">Atelier</div>
    <div class="wrap">
      <app-head eyebrow="How it is made" lead="Four careful chapters between your measurement and the day you wear it.">From tape to <span class="accent">first wearing</span>.</app-head>
      <div class="story-grid">
        <div class="story-stage">
          <div class="arch-frame story-frame" [class]="'arch-frame story-frame' + (on() ? ' on' + (on() + 1) : '')">
            @for (c of ch; track c.n; let i = $index) {
              <app-pic [name]="c.img" [alt]="c.t + ' at Dola Fashion'" [w]="800" [h]="1000" [cls]="i === on() ? 'on' : ''" />
            }
            <span class="story-num">{{ ch[on()].n }}</span>
          </div>
          <div class="story-life rv"><app-pic name="lifestyle-seated" alt="Women in festive Dola outfits, seated" [w]="1200" [h]="750" /></div>
        </div>
        <div>
          <svg class="story-thread" viewBox="0 0 60 900" preserveAspectRatio="none" aria-hidden="true"><path d="M30 0 C 55 150, 5 300, 30 450 C 55 600, 5 750, 30 900"/><path class="draw" d="M30 0 C 55 150, 5 300, 30 450 C 55 600, 5 750, 30 900"/></svg>
          @for (c of ch; track c.n; let i = $index) {
            <article #chap class="chapter" [class.on]="i === on()" tabindex="0" role="button" [attr.aria-label]="'Chapter ' + c.n + ' ' + c.t"
              (click)="on.set(i)" (keydown.enter)="on.set(i)" (keydown.space)="on.set(i); $event.preventDefault()">
              <span class="ch-n">{{ c.n }}</span><h3>{{ c.t }}</h3><p>{{ c.p }}</p>
              @if (i === 0) { <div class="tape-line" aria-hidden="true"></div> }
              <div class="ch-bar"><i></i></div>
            </article>
          }
          <p class="mt-22"><a class="btn btn-dark" [go]="['/book']">Start with a measurement <span class="arr">→</span></a></p>
        </div>
      </div>
    </div>
  </section>`
})
export class StoryComponent implements AfterViewInit, OnDestroy {
  ch = CHAPTERS; on = signal(0);
  @ViewChildren('chap') chaps!: QueryList<ElementRef<HTMLElement>>;
  private io?: IntersectionObserver;
  ngAfterViewInit() {
    if (typeof IntersectionObserver === 'undefined') return;
    this.io = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) this.on.set(this.chaps.toArray().findIndex((c) => c.nativeElement === e.target));
    }), { rootMargin: '-38% 0px -38% 0px' });
    this.chaps.forEach((c) => this.io!.observe(c.nativeElement));
  }
  ngOnDestroy() { this.io?.disconnect(); }
}
