import { Component, computed, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HeadComponent } from '../../shared/head.component';
import { GoDirective } from '../../shared/directives';
import { DOLA } from '../../core/data/catalog';
import { COACH } from '../measure/measure-lab.data';

@Component({
  selector: 'app-measure-guide', standalone: true, imports: [HeadComponent, GoDirective, FormsModule],
  template: `
  <main class="page" data-page="measure-guide"><div class="wrap">
    <app-head [level]="1" eyebrow="Size &amp; measure guide" lead="Find your ready-made size, or learn how our specialist measures you for made-to-order outfits.">Measure <span class="accent">yourself</span></app-head>
    <section class="card size-finder"><h2 class="h-display h-3">Size finder</h2>
      <div class="ml-fields"><div class="field"><label for="g-bust">Bust (inches)</label><input id="g-bust" class="input" type="number" inputmode="decimal" [ngModel]="bust()" (ngModelChange)="bust.set(+$event)"></div>
        <div class="field"><label for="g-waist">Waist (inches)</label><input id="g-waist" class="input" type="number" inputmode="decimal" [ngModel]="waist()" (ngModelChange)="waist.set(+$event)"></div>
        <div class="field"><label for="g-hip">Hip (inches)</label><input id="g-hip" class="input" type="number" inputmode="decimal" [ngModel]="hip()" (ngModelChange)="hip.set(+$event)"></div></div>
      <div class="note-box" role="status"><b>{{ result() }}</b></div></section>
    <section class="card"><h2 class="h-display h-3">Size chart (inches)</h2>
      <div class="table-wrap"><table class="table"><thead><tr><th>Size</th><th>Bust</th><th>Waist</th><th>Hip</th></tr></thead><tbody>@for (s of sizes; track s.size) { <tr><td><b>{{ s.size }}</b></td><td>{{ s.bust }}</td><td>{{ s.waist }}</td><td>{{ s.hip }}</td></tr> }</tbody></table></div>
      <p class="price-note">Garment measurements are larger than body measurements. Between two sizes, choose the larger, or book a custom fit.</p></section>
    <section class="card"><h2 class="h-display h-3">How we measure</h2>
      @for (g of groups; track g[0]) { <h3>{{ g[0] }}</h3><dl class="guide-list">@for (f of g[1]; track f) { <dt>{{ f }}</dt><dd>{{ coach(f) }}</dd> }</dl> }
      <div class="card-actions"><a class="btn btn-gold" [go]="['/book']">Book home measurement</a><a class="btn btn-ghost" [go]="['/measure-lab']">See a simulated visit</a></div></section>
  </div></main>`
})
export class MeasureGuideComponent {
  sizes = DOLA.SIZE_GUIDE as any[]; bust = signal(38); waist = signal(32); hip = signal(40);
  groups = Object.entries(DOLA.MEASURE.groups as Record<string, string[]>);
  coach(f: string) { return COACH[f] ?? 'Keep the tape snug but not tight, level with the floor.'; }
  result = computed(() => {
    const b = this.bust(), w = this.waist(), h = this.hip();
    if (![b, w, h].every((n) => n > 20 && n < 70)) return 'Enter your bust, waist and hip in inches.';
    const idx = (k: 'bust' | 'waist' | 'hip', n: number) => this.sizes.findIndex((s) => n <= s[k]);
    const arr = [idx('bust', b), idx('waist', w), idx('hip', h)];
    if (arr.some((i) => i < 0)) return 'You are beyond our ready-made range — a custom fit will give the best result. Book a home measurement.';
    const i = Math.max(...arr); const tight = arr[0] !== arr[2];
    return `Suggested size: ${this.sizes[i].size}${tight ? ' (your measurements fall in different sizes — consider Custom Fit)' : ''}.`;
  });
}
