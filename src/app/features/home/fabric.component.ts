import { Component, computed, inject, signal } from '@angular/core';
import { PicComponent } from '../../shared/pic.component';
import { HeadComponent } from '../../shared/head.component';
import { GoDirective, RevealDirective } from '../../shared/directives';
import { BdtPipe } from '../../shared/bdt.pipe';
import { DOLA, fabricOf } from '../../core/data/catalog';
import { StoreService } from '../../core/services/store.service';
import { PricingService } from '../../core/services/pricing.service';
import { HomeState } from './home.state';
import { FAN_IDS, FAB_MACRO, FAB_MODEL, FAB_TINT } from './home.data';

@Component({
  selector: 'app-fabric', standalone: true, imports: [PicComponent, HeadComponent, GoDirective, RevealDirective, BdtPipe],
  template: `
  <section class="section" id="fabric"><div class="wrap">
    <app-head eyebrow="Pick a Fabric" lead="Tap a fabric to see it large. Each price covers the cloth for one full outfit; your outfit total is stitched from these in the builder below.">Choose your <span class="accent">cloth</span> first.</app-head>
    <div class="fab-stage rv" [style.--fab-tint]="tint()">
      <div class="fab-giant" aria-hidden="true">{{ cur().name }}</div>
      <div class="fab-info"><span class="eyebrow">Now showing</span><h3>{{ cur().name }}</h3><p class="muted0">{{ cur().note }}</p>
        <p class="price fab-price-lg">@if (cur().pricePerYard) { {{ cur().pricePerYard | bdt }} <span class="per-yd">/ outfit</span> } @else { Your fabric · stitching only }</p>
        <p class="fab-bag-note">Tap <b>+</b> on a card to add that fabric outfit to your bag.</p></div>
      <div class="fab-model" data-tilt="5"><app-pic [name]="model()" [alt]="'Model in ' + cur().name" [w]="720" [h]="960" /></div>
      <div class="fab-fan">
        @for (f of fans; track f.id; let k = $index) {
          <div class="fab-card" [class.is-on]="f.id === state.fabricId()" [class.flipped]="flipped() === f.id" [style.transform]="f.id === state.fabricId() ? null : 'rotate(' + ((k - 2.5) * 4) + 'deg)'"
            role="button" tabindex="0" [attr.aria-label]="f.name + ', ' + f.pricePerYard + ' taka for one outfit'" (click)="choose(f.id)" (keydown.enter)="choose(f.id)" (keydown.space)="choose(f.id); $event.preventDefault()">
            <app-pic [name]="macro(f.id)" [alt]="f.name + ' fabric close-up'" [w]="400" [h]="460" [eager]="k < 3" />
            <div class="fc-in"><h4>{{ f.name }}</h4><span class="fc-price">{{ f.pricePerYard ? (f.pricePerYard | bdt) + ' / outfit' : 'Your fabric' }}</span></div>
            <span class="fab-back" aria-hidden="true"><b>{{ f.name }}</b><small>{{ f.note }}</small><span>{{ f.pricePerYard ? (f.pricePerYard | bdt) + ' / outfit' : 'Bring your own cloth' }}</span></span>
            <button class="fab-plus" type="button" (click)="add(f.id); $event.stopPropagation()" [attr.aria-label]="'Add ' + f.name + ' outfit to bag'">+</button>
          </div>
        }
      </div>
      <div class="fab-sheen" aria-hidden="true"></div>
    </div>
    <p class="center mt-18"><a class="btn btn-ghost" [go]="['/measure-guide']">Measuring guide</a> <a class="btn btn-dark" href="#builder" (click)="jump($event)">Build with this fabric</a></p>
  </div></section>`
})
export class FabricComponent {
  state = inject(HomeState); private store = inject(StoreService);
  fans = FAN_IDS.map((id) => fabricOf(id));
  flipped = signal('');
  cur = computed(() => fabricOf(this.state.fabricId()));
  tint = computed(() => FAB_TINT[this.state.fabricId()] || '#b69560');
  model = computed(() => FAB_MODEL[this.state.fabricId()] || 'u-gown-2');
  macro(id: string) { return FAB_MACRO[id] || 'macro-silk'; }
  choose(id: string) {
    if (this.state.fabricId() === id) { this.flipped.update((x) => (x === id ? '' : id)); return; }
    this.flipped.set(''); this.state.fabricId.set(id);
  }
  add(id: string) {
    /* a ready fabric outfit = the Three Piece stitching + this cloth, added as a custom outfit on the default design */
    this.store.addDesign('DL-DSN-105', id, { neckline: 'round', sleeve: 'three-quarter', length: 'knee-length' });
  }
  jump(e: Event) { e.preventDefault(); document.getElementById('builder')?.scrollIntoView({ behavior: 'smooth' }); }
}
