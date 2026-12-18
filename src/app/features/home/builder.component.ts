import { Component, computed, effect, inject, signal } from '@angular/core';
import { PicComponent } from '../../shared/pic.component';
import { HeadComponent } from '../../shared/head.component';
import { OdoComponent } from '../../shared/odo.component';
import { RevealDirective } from '../../shared/directives';
import { BdtPipe } from '../../shared/bdt.pipe';
import { DOLA, designOf, fabricOf } from '../../core/data/catalog';
import { PricingService } from '../../core/services/pricing.service';
import { StoreService } from '../../core/services/store.service';
import { HomeState } from './home.state';
import { FAB_BANDS, FAB_MACRO, FAB_TINT } from './home.data';

const DEF = { neckline: 'round', sleeve: 'three-quarter', length: 'knee-length' };

@Component({
  selector: 'app-builder', standalone: true, imports: [PicComponent, HeadComponent, OdoComponent, RevealDirective, BdtPipe],
  template: `
  <section class="section section--white" id="builder"><div class="wrap">
    <app-head eyebrow="Weaver Builder" lead="Choose a design, a fabric and your finishing touches. The total below uses the same math as booking and checkout — no surprises.">Build it, <span class="accent">price</span> it live.</app-head>
    <div class="builder">
      <div class="weave-stage rv">
        <svg class="weave-threads" viewBox="0 0 600 600" preserveAspectRatio="none" aria-hidden="true">
          <path [style.stroke]="tint()" d="M-20 120 C 150 60, 300 190, 620 110"/><path [style.stroke]="tint()" d="M-20 240 C 160 180, 320 310, 620 230"/><path [style.stroke]="tint()" d="M-20 360 C 150 300, 310 430, 620 350"/><path [style.stroke]="tint()" d="M-20 480 C 170 420, 320 540, 620 470"/></svg>
        <div class="weave-preview">
          <app-pic [name]="design().img" alt="Your outfit preview" [w]="720" [h]="960" tag="Demo preview" />
          <div class="wp-fabric" [class.pulse]="pulse()" [style.backgroundImage]="'url(assets/img/' + macro() + '.webp)'" aria-hidden="true"></div>
          <div class="wp-tint" [style.background]="tint()" aria-hidden="true"></div>
          <div class="weave-bands" [class.go]="bandsGo()" aria-hidden="true">@for (c of bands(); track $index; let i = $index) { <i [style.background]="c" [style.--i]="i"></i> }</div>
          <span class="wp-tag">{{ design().name }} · {{ fabric().name }} · {{ sel()['neckline'] }} / {{ sel()['sleeve'] }} / {{ sel()['length'] }}</span>
        </div>
      </div>
      <div class="build-panel rv">
        <div class="build-group"><h4><span class="bg-n">1</span> Design</h4><div class="opt-row">
          @for (d of designs; track d.id) { <button class="opt opt-img" type="button" [class.is-on]="d.id === designId()" [attr.aria-pressed]="d.id === designId()" (click)="designId.set(d.id)"><app-pic [name]="d.img" alt="" [w]="30" [h]="30" [tag]="null" />{{ d.name }}</button> }
        </div></div>
        <div class="build-group"><h4><span class="bg-n">2</span> Fabric</h4><div class="opt-row">
          @for (f of fabrics; track f.id) { <button class="swatch-opt" type="button" [class.is-on]="f.id === st.fabricId()" [attr.aria-pressed]="f.id === st.fabricId()" (click)="setFabric(f.id)"><span class="sw"><app-pic [name]="mac(f.id)" alt="" [w]="46" [h]="46" [tag]="null" /></span>{{ f.name }}</button> }
        </div></div>
        @for (g of groups; track g.k; let n = $index) {
          <div class="build-group"><h4><span class="bg-n">{{ n + 3 }}</span> {{ g.label }}</h4><div class="opt-row">
            @for (o of g.items; track o.id) { <button class="opt" type="button" [class.is-on]="sel()[g.k] === o.id" [attr.aria-pressed]="sel()[g.k] === o.id" (click)="setOpt(g.k, o.id)">{{ o.name }}@if (o.price) { <span class="add"> {{ o.price > 0 ? '+' : '−' }}{{ abs(o.price) | bdt }}</span> }</button> }
          </div></div>
        }
        <div class="build-stitch" [style.transform]="'scaleX(' + stitch() + ')'"></div>
        <div class="build-total"><div class="build-lines">
            <div><span>{{ design().name }} (design, incl. {{ defFab().name }})</span><span>{{ design().v3BasePrice | bdt }}</span></div>
            <div><span>Fabric · {{ fabric().name }}</span><span>{{ fDiff() === 0 ? 'included' : (fDiff() > 0 ? '+' : '−') + (abs(fDiff()) | bdt) }}</span></div>
            <div><span>Stitching · {{ design().category }}</span><span>included</span></div>
            <div><span>Style choices</span><span>{{ math().optionsCost ? (math().optionsCost > 0 ? '+' : '−') + (abs(math().optionsCost) | bdt) : 'included' }}</span></div>
          </div>
          <div class="build-grand"><span class="b800">Your outfit</span><span class="odo"><app-odo [value]="math().unit" /></span></div>
          <p class="save-note">{{ saving() > 0 ? 'You save ' + (saving() | bdt) + ' versus this design in its default fabric.' : 'Outfit total — delivery is added at checkout (free inside Dhaka over ৳5,000).' }}</p>
          <div class="row-wrap mt-14"><button class="btn btn-gold flex1" type="button" (click)="add()">Add to bag</button><button class="btn btn-ghost" type="button" (click)="reset()">Reset</button></div>
          <p class="fine-note mt-12">Home visit ৳200 and delivery are added at booking — the same numbers everywhere.</p>
        </div>
      </div>
    </div>
  </div></section>`
})
export class BuilderComponent {
  st = inject(HomeState); private store = inject(StoreService); private pricing = inject(PricingService);
  designs = DOLA.DESIGNS; fabrics = DOLA.FABRICS;
  groups = [{ k: 'neckline', label: 'Neckline', items: DOLA.OPTIONS.neckline }, { k: 'sleeve', label: 'Sleeve', items: DOLA.OPTIONS.sleeve }, { k: 'length', label: 'Length', items: DOLA.OPTIONS.length }];
  designId = signal('DL-DSN-101'); sel = signal<Record<string, string>>({ ...DEF });
  pulse = signal(false); bandsGo = signal(false);
  design = computed(() => designOf(this.designId()));
  fabric = computed(() => fabricOf(this.st.fabricId()));
  defFab = computed(() => fabricOf(this.design().defaultFabricId));
  math = computed(() => this.pricing.outfit({ designId: this.designId(), fabricId: this.st.fabricId(), options: this.sel() }));
  fDiff = computed(() => this.fabric().pricePerYard - this.defFab().pricePerYard);
  saving = computed(() => this.pricing.outfit({ designId: this.designId(), options: DEF }).unit - this.math().unit);
  tint = computed(() => FAB_TINT[this.st.fabricId()] || '#b69560');
  macro = computed(() => FAB_MACRO[this.st.fabricId()] || 'macro-silk');
  bands = computed(() => FAB_BANDS[this.st.fabricId()] || FAB_BANDS['silk-jacquard']);
  stitch = computed(() => Math.min(1, 0.35 + this.math().unit / 12000));
  constructor() {
    /* weave animation + fabric pulse whenever the cloth changes */
    effect(() => { this.st.fabricId(); this.pulse.set(false); this.bandsGo.set(false); setTimeout(() => { this.pulse.set(true); this.bandsGo.set(true); }, 20); setTimeout(() => this.bandsGo.set(false), 1700); }, { allowSignalWrites: true });
  }
  mac(id: string) { return FAB_MACRO[id] || 'macro-silk'; }
  abs(n: number) { return Math.abs(n); }
  setFabric(id: string) { this.st.fabricId.set(id); }
  setOpt(k: string, v: string) { this.sel.update((s) => ({ ...s, [k]: v })); }
  reset() { this.designId.set('DL-DSN-101'); this.sel.set({ ...DEF }); this.st.fabricId.set('jamdani'); }
  add() { this.store.addDesign(this.designId(), this.st.fabricId(), { ...this.sel() }); }
}
