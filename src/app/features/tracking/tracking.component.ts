import { Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { HeadComponent } from '../../shared/head.component';
import { GoDirective } from '../../shared/directives';
import { BdtPipe } from '../../shared/bdt.pipe';
import { DOLA } from '../../core/data/catalog';
import { StoreService } from '../../core/services/store.service';

@Component({
  selector: 'app-tracking', standalone: true, imports: [HeadComponent, BdtPipe, FormsModule],
  template: `
  <main class="page" data-page="tracking"><div class="wrap">
    <app-head [level]="1" eyebrow="Track" lead="Custom and ready-made orders follow different paths. Enter an order ID, or use the sample orders below.">Where is my <span class="accent">order</span>?</app-head>
    @if (placed) { <div class="note-box big" role="status"><h3>Order placed (demo)</h3><p>Your demo order <b>{{ placed }}</b> is saved in this browser only. Nothing was charged or sent.</p></div> }
    <form class="track-form card" (ngSubmit)="find()"><label for="t-id">Order ID</label><div class="coupon-form"><input id="t-id" class="input" name="id" [(ngModel)]="query" placeholder="DF-26101" maxlength="20"><button class="btn btn-gold" type="submit">Track</button></div>
      <p class="price-note">Try the samples: @for (o of samples; track o.id) { <button type="button" class="link-btn" (click)="query = o.id; find()">{{ o.id }} ({{ o.custom ? 'custom' : 'ready-made' }})</button> }</p></form>
    @if (order(); as o) {
      <article class="track-card card">
        <div class="order-head"><div><h2>{{ o.id }}</h2><small>{{ o.custom ? 'Custom order — 8 tracked stages' : 'Ready-made order' }} · {{ o.total | bdt }}</small></div><span class="badge badge-status">{{ steps()[idx()] }}</span></div>
        <ol class="route-map" [attr.aria-label]="'Order progress'">
          @for (s of steps(); track s; let i = $index) { <li class="route-step" [class.done]="i < idx()" [class.now]="i === idx()"><span class="rs-dot">{{ i < idx() ? '✓' : i + 1 }}</span><b>{{ s }}</b></li> }
        </ol>
        <div class="bag-lines">@for (l of o.lines; track l.name) { <div class="sum-line item"><span>{{ l.name }} × {{ l.qty }}</span><b>{{ l.unit * l.qty | bdt }}</b></div> }</div>
        <p class="price-note">{{ o.custom ? 'A custom order cannot move to Delivery until the quality check is approved.' : 'Ready-made orders ship in 1–3 working days.' }} Demo: stages advance when staff update them in the admin and production portals (Phase 2).</p>
        <button class="btn btn-ghost btn-sm" type="button" (click)="advance()" [disabled]="idx() >= steps().length - 1">Simulate next stage (demo)</button>
      </article>
    } @else if (searched()) { <p class="empty">We could not find that order ID. Check it and try again.</p> }
  </div></main>`
})
export class TrackingComponent {
  private store = inject(StoreService); private route = inject(ActivatedRoute); placed: string | null = null;
  query = ''; searched = signal(false);
  samples = [
    { id: 'DF-26101', custom: true, total: 6850, stage: 3, lines: [{ name: 'Chikan Panel Kurti', qty: 1, unit: 1650, custom: true }, { name: 'Anarkali Court Set', qty: 1, unit: 5200, custom: true }] },
    { id: 'DF-26102', custom: false, total: 3465, stage: 2, lines: [{ name: 'Noor Jacquard Three Piece', qty: 1, unit: 3465, custom: false }] }
  ];
  stageOverride = signal<Record<string, number>>({}); current = signal<any>(null);
  order = computed(() => this.current());
  steps = computed(() => (this.current()?.custom ? DOLA.TRACKING.custom : DOLA.TRACKING.ready) as string[]);
  idx = computed(() => { const o = this.current(); return o ? Math.min(this.steps().length - 1, this.stageOverride()[o.id] ?? o.stage ?? 0) : 0; });
  constructor() {
    this.route.queryParamMap.pipe(takeUntilDestroyed()).subscribe((q) => {
      this.placed = q.get('placed') ? q.get('id') : null; this.query = q.get('id') ?? '';
      if (this.query) this.find(); else { this.current.set(null); this.searched.set(false); }
    });
  }
  find() {
    const q = this.query.trim().toUpperCase(); this.searched.set(true);
    const mine = this.store.lastOrder(); const o = (mine && mine.id === q ? { ...mine, stage: 0 } : null) ?? this.samples.find((x) => x.id === q) ?? null;
    this.current.set(o);
  }
  advance() { const o = this.current(); if (!o) return; this.stageOverride.update((m) => ({ ...m, [o.id]: Math.min(this.steps().length - 1, this.idx() + 1) })); }
}
