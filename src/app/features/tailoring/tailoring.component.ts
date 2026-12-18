import { Component, computed, signal } from '@angular/core';
import { HeadComponent } from '../../shared/head.component';
import { PicComponent } from '../../shared/pic.component';
import { GoDirective, RevealDirective } from '../../shared/directives';
import { BdtPipe } from '../../shared/bdt.pipe';
import { DOLA, fabricOf } from '../../core/data/catalog';

@Component({
  selector: 'app-tailoring', standalone: true, imports: [HeadComponent, PicComponent, GoDirective, RevealDirective, BdtPipe],
  template: `
  <main class="page" data-page="dressmaking"><div class="wrap">
    <app-head [level]="1" eyebrow="Custom tailoring" lead="Choose a design and fabric, or bring your own. Female measurement staff visit your home in eight Dhaka areas.">Stitched for <span class="accent">your</span> measurements</app-head>
    <div class="two-col rv">
      <div><app-pic name="story-measure" alt="Home measurement visit" cls="arch tall" [w]="900" [h]="1100" /></div>
      <div><h2 class="h-display h-2">How it <span class="accent">works</span></h2>
        <ol class="steps-list">
          <li><b>Book a visit</b> — home (৳200), existing measurement (free), or outlet (free).</li>
          <li><b>Be measured</b> — a verified female specialist records your measurement points.</li>
          <li><b>Approve the design</b> — see the fit preview and confirm before cutting.</li>
          <li><b>Receive your outfit</b> — 8 tracked stages, delivered to your door.</li></ol>
        <div class="card-actions"><a class="btn btn-gold" [go]="['/book']">Book measurement</a><a class="btn btn-ghost" [go]="['/measure-lab']">Try the measurement lab</a></div></div>
    </div>

    <section class="section-in"><h2 class="h-display h-2">Female home <span class="accent">measurement</span></h2>
      <div class="trust-strip">
        <span class="trust-item"><span>Verified female staff only<small>ID card shown before every visit</small></span></span>
        <span class="trust-item"><span>8 Dhaka areas<small>{{ areas }}</small></span></span>
        <span class="trust-item"><span>Private by design<small>Staff see only their assigned visit</small></span></span>
        <span class="trust-item"><span>You approve every number<small>Digital approval before we cut</small></span></span>
      </div></section>

    <section class="section-in"><h2 class="h-display h-2">Custom design <span class="accent">gallery</span></h2>
      <div class="grid-cards">
        @for (d of designs; track d.id) {
          <article class="card d-card rv"><div class="p-media"><a [go]="['/book']" [goQ]="{ design: d.id }"><app-pic [name]="d.img" [alt]="d.name" cls="p-img" [w]="600" [h]="780" [tag]="null" /></a></div>
            <div class="p-body"><small class="p-cat">{{ d.id }} · {{ d.category }}</small><h3 class="p-name">{{ d.name }}</h3><div class="p-price"><span class="price">from {{ d.v3BasePrice | bdt }}</span></div></div></article>
        }
      </div>
      <p class="mt-16"><a class="btn btn-dark" [go]="['/designs']">Open the full design gallery</a></p></section>

    <section class="section-in"><h2 class="h-display h-2">Fabric <span class="accent">selection</span></h2>
      <div class="fabric-grid">
        @for (f of fabrics; track f.id) {
          <article class="card fabric-card rv"><app-pic [name]="macro(f.id)" [alt]="f.name + ' close-up'" [w]="400" [h]="300" [tag]="null" /><div class="p-body"><h3 class="p-name">{{ f.name }}</h3><p class="p-sub">{{ f.note }}</p><span class="price">{{ f.pricePerYard ? (f.pricePerYard | bdt) : 'Free' }} <small>/ outfit</small></span></div></article>
        }
      </div>
    </section>

    <section class="section-in"><h2 class="h-display h-2">Customisation <span class="accent">options</span></h2>
      <div class="price-tables">
        @for (g of groups; track g.label) {
          <div class="price-box card"><h3>{{ g.label }}</h3>@for (o of g.items; track o.id) { <div class="sum-line"><span>{{ o.name }}</span><b>{{ o.price ? ((o.price > 0 ? '+' : '−') + (abs(o.price) | bdt)) : 'Included' }}</b></div> }</div>
        }
      </div></section>

    <section class="section-in"><h2 class="h-display h-2">Open <span class="accent">prices</span></h2>
      <div class="price-tables">
        <div class="price-box card"><h3>Stitching (from)</h3>@for (k of stitchKeys; track k) { <div class="sum-line"><span>{{ k }}</span><b>{{ stitching[k] | bdt }}</b></div> }
          <p class="price-note">Final price depends on design and fabric — always shown itemised before you confirm.</p></div>
        <div class="price-box card"><h3>Fabric (full outfit)</h3>@for (f of fabrics; track f.id) { <div class="sum-line"><span>{{ f.name }}</span><b>{{ f.pricePerYard ? (f.pricePerYard | bdt) : 'Free' }}</b></div> }</div>
        <div class="price-box card"><h3>Home visit areas (8)</h3>@for (z of zones; track z) { <div class="sum-line"><span>{{ z }}</span><b>Visit ৳200</b></div> }
          <p class="price-note">Outside these areas? Book an outlet measurement at Jamuna Future Park.</p></div>
      </div></section>

    <section class="section-in"><h2 class="h-display h-2">Fabric <span class="accent">quiz</span></h2><p>Three quick questions and we suggest a fabric.</p>
      @for (r of quiz; track r.k) {
        <p class="q-label">{{ r.label }}</p><div class="chip-row">@for (o of r.opts; track o[0]) { <button type="button" class="chip" [class.is-on]="ans()[r.k] === o[0]" (click)="pick(r.k, o[0])">{{ o[1] }}</button> }</div>
      }
      @if (rec(); as f) { <div class="note-box big"><h3>We suggest: {{ f.name }} — {{ f.pricePerYard | bdt }}</h3><p>{{ f.note }}</p><a class="btn btn-gold" [go]="['/book']" [goQ]="{ fabric: f.id }">Book with {{ f.name }}</a></div> }
    </section>

    <section class="section-in"><h2 class="h-display h-2">What customers <span class="accent">say</span></h2><p class="demo-note"><span class="demo-tag">Demo</span> Sample reviews for this prototype.</p>
      <div class="review-grid">@for (r of reviews; track r[0]) { <article class="card review-card rv"><div class="r-in"><div class="stars" aria-label="5 out of 5">★★★★★</div><p>“{{ r[1] }}”</p><small>{{ r[0] }} · Demo review</small></div></article> }</div></section>

    <section class="section-in"><h2 class="h-display h-2">Questions</h2>
      @for (f of faqs; track f.q; let i = $index) { <div class="acc" [class.open]="open() === i"><button type="button" (click)="open.set(open() === i ? -1 : i)" [attr.aria-expanded]="open() === i"><span>{{ f.q }}</span><span class="chev" aria-hidden="true">▾</span></button><div class="acc-body"><div class="acc-in"><p>{{ f.a }}</p></div></div></div> }
    </section>

    <section class="section-in center"><h2 class="h-display h-2">Ready when you are.</h2><p class="lead">Book a home measurement from ৳200, or visit us free at Jamuna Future Park.</p><p><a class="btn btn-gold" [go]="['/book']">Book home measurement <span class="arr">→</span></a></p></section>
  </div></main>`
})
export class TailoringComponent {
  designs = DOLA.DESIGNS.slice(0, 6); fabrics = DOLA.FABRICS; stitching: Record<string, number> = DOLA.STITCHING; stitchKeys = Object.keys(DOLA.STITCHING);
  zones: string[] = DOLA.ALL_AREAS.slice(0, 8); areas = this.zones.join(', ');
  groups = [{ label: 'Neckline', items: DOLA.OPTIONS.neckline }, { label: 'Sleeve', items: DOLA.OPTIONS.sleeve }, { label: 'Dress length', items: DOLA.OPTIONS.length }];
  faqs = DOLA.FAQS.slice(0, 6); open = signal(0);
  reviews = [['Nusrat J., Gulshan', 'The home measurement felt easy and respectful. My three piece fit perfectly on the first try.'], ['Farhana A., Uttara', 'The booking price matched exactly what I built online.'], ['Tasnim R., Dhanmondi', 'Bridal jamdani finished two days early with its quality-check card.']];
  quiz = [
    { k: 'feel', label: 'How should it feel?', opts: [['soft', 'Soft & breathable'], ['flowy', 'Flowy drape'], ['rich', 'Rich & festive'], ['heritage', 'Handloom heritage']] },
    { k: 'season', label: 'Season?', opts: [['hot', 'Hot days'], ['mild', 'Mild / evening']] },
    { k: 'budget', label: 'Fabric budget?', opts: [['low', 'Under ৳1,500'], ['mid', '৳1,500–2,500'], ['high', 'Premium']] }];
  ans = signal<Record<string, string>>({});
  rec = computed(() => {
    const a = this.ans(); if (!(a['feel'] && a['season'] && a['budget'])) return null;
    let id = 'cotton-lawn';
    if (a['feel'] === 'rich') id = a['budget'] === 'high' ? 'katan' : 'silk-jacquard'; else if (a['feel'] === 'flowy') id = a['season'] === 'hot' ? 'georgette' : 'organza';
    else if (a['feel'] === 'heritage') id = 'jamdani'; else id = a['season'] === 'hot' ? 'cotton-lawn' : 'linen';
    return fabricOf(id);
  });
  pick(k: string, v: string) { this.ans.update((a) => ({ ...a, [k]: v })); }
  abs(n: number) { return Math.abs(n); }
  macro(id: string) { return ({ 'cotton-lawn': 'macro-cotton', linen: 'macro-linen', georgette: 'macro-georgette', 'silk-jacquard': 'macro-jacquard', organza: 'macro-organza', katan: 'macro-katan', jamdani: 'macro-jamdani' } as Record<string, string>)[id] ?? 'macro-own'; }
}
