import { Component, inject } from '@angular/core';
import { PicComponent } from '../../shared/pic.component';
import { HeadComponent } from '../../shared/head.component';
import { GoDirective, RevealDirective, SplitDirective } from '../../shared/directives';
import { BdtPipe } from '../../shared/bdt.pipe';
import { DOLA, OUTLET } from '../../core/data/catalog';
import { HomeState } from './home.state';
import { REVIEWS, TRUST } from './home.data';

@Component({
  selector: 'app-trust', standalone: true, imports: [PicComponent, HeadComponent, GoDirective, RevealDirective, SplitDirective, BdtPipe],
  template: `
  <section class="section" id="trust"><div class="wrap">
    <div class="trust-strip">
      @for (t of trust; track t.t; let i = $index) {
        <div class="trust-item rv" [attr.data-d]="i * 0.07"><span class="t-ic"><svg width="22" height="22" viewBox="0 0 24 24" fill="none"><path [attr.d]="t.ic" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></span><div><b>{{ t.t }}</b><p>{{ t.p }}</p></div></div>
      }
    </div>
    <div class="count-grid mt-sec">
      <div class="rv"><span class="eyebrow">Eid order book</span>
        <h2 class="h-display h-2" data-split>Book early, wear it <span class="accent">calmly</span>.</h2>
        <p class="lead">Custom outfits take 7–14 working days after design approval. This countdown runs to the demo Eid order deadline — book before it closes and your fitting is scheduled first.</p>
        <div class="countdown" [class.urgent]="st.diff() < 7 * 864e5" aria-live="off">
          @for (p of st.parts(); track p[0]) { <div class="cd-cell"><b>{{ pad(p[1]) }}</b><span>{{ p[0] }}</span></div> }
        </div>
        <div class="cd-bar"><i [style.width.%]="Math.max(2, st.progress() * 100)"></i></div>
        <p class="cd-pct">{{ Math.round(st.progress() * 100) }}% of the Eid order window has passed — {{ st.daysLeft() }} days left to book.</p>
        <p class="mt-18"><a class="btn btn-gold" [go]="['/book']">Reserve my slot <span class="arr">→</span></a></p></div>
      <div class="rv"><app-pic name="mood-eid" alt="Eid festive outfit" [w]="900" [h]="700" /></div>
    </div>
    <div class="mt-sec">
      <app-head eyebrow="Price list" lead="The same numbers the builder, booking and checkout use. Demo prices.">Stitching & fabric <span class="accent">prices</span>.</app-head>
      <div class="price-grid">
        <div class="tbl-wrap"><table class="tbl"><thead><tr><th>Stitching</th><th>From</th></tr></thead><tbody>
          @for (k of stitchKeys; track k) { <tr><td>{{ k }}</td><td>{{ stitching[k] | bdt }}</td></tr> }
          <tr><td>Home measurement visit</td><td>{{ 200 | bdt }}</td></tr><tr><td>Outlet measurement</td><td>Free</td></tr></tbody></table></div>
        <div class="tbl-wrap"><table class="tbl"><thead><tr><th>Fabric (one outfit)</th><th>Price</th></tr></thead><tbody>
          @for (f of fabrics; track f.id) { <tr><td>{{ f.name }}</td><td>{{ f.pricePerYard ? (f.pricePerYard | bdt) : 'Free' }}</td></tr> }</tbody></table></div>
      </div>
    </div>
  </div></section>

  <section class="section section--white" id="reviews"><div class="wrap">
    <app-head eyebrow="Reviews" [center]="true" lead="These are sample reviews for this demo — real customer reviews will replace them at launch.">Demo reviews, <span class="accent">honestly</span> labelled.</app-head>
    <div class="review-grid">
      @for (r of reviews; track r.n; let i = $index) {
        <article class="card review-card rv" [attr.data-d]="i * 0.09"><app-pic [name]="r.img" [alt]="'Outfit worn by ' + r.n" [w]="640" [h]="420" cls="r-img" />
          <div class="r-in"><span class="demo-tag">Demo review</span><div class="stars" aria-label="5 out of 5 stars">★★★★★</div><p>“{{ r.t }}”</p>
            <div class="r-who"><span class="r-av">{{ r.n.charAt(0) }}</span><div><b>{{ r.n }}</b><br><span class="who-sub">{{ r.a }}, Dhaka</span></div></div></div></article>
      }
    </div>
  </div></section>

  <section class="section" id="outlet"><div class="wrap"><div class="outlet-grid">
    <div class="outlet-img rv"><app-pic name="outlet" alt="Dola Fashion outlet at Jamuna Future Park" [w]="1200" [h]="900" />
      <span class="pin-drop"><svg width="34" height="34" viewBox="0 0 24 24" fill="currentColor"><path d="M12 22s-7-6-7-11.5A7 7 0 1 1 19 10.5C19 16 12 22 12 22zm0-9.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z"/></svg></span></div>
    <div class="rv"><span class="eyebrow">Visit us</span><h2 class="h-display h-1" data-split>Jamuna <span class="accent">Future Park</span>.</h2>
      <p class="lead">Try fabrics in person, get measured free at the outlet, and see the rack with your own eyes. Demo outlet details — the real shop number is added at launch.</p>
      <p class="hours-clock"><svg width="22" height="22" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.8"/><path class="hand" d="M12 7v5l3 2" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg> {{ outlet.hours }}</p>
      <p class="row-wrap mt-20"><a class="btn btn-gold" [go]="['/outlet']">Outlet details</a>
        <a class="btn btn-ghost" [href]="outlet.maps" target="_blank" rel="noopener noreferrer">Open in Maps</a></p></div>
  </div></div></section>`
})
export class TrustComponent {
  st = inject(HomeState); Math = Math; trust = TRUST; reviews = REVIEWS; outlet = OUTLET;
  stitching: Record<string, number> = DOLA.STITCHING; stitchKeys = Object.keys(DOLA.STITCHING); fabrics = DOLA.FABRICS;
  pad(n: number) { return String(n).padStart(2, '0'); }
}
