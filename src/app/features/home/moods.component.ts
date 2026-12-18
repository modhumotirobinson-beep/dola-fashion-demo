import { Component } from '@angular/core';
import { PicComponent } from '../../shared/pic.component';
import { HeadComponent } from '../../shared/head.component';
import { GoDirective, RevealDirective } from '../../shared/directives';
import { MOODS } from './home.data';

@Component({
  selector: 'app-moods', standalone: true, imports: [PicComponent, HeadComponent, GoDirective, RevealDirective],
  template: `
  <section class="section" id="moods"><div class="wrap">
    <app-head eyebrow="Collections" [center]="true" lead="Pick the day you are dressing for — we will fit the outfit to you.">Six moods, one <span class="accent">measure</span>.</app-head>
    <div class="moods-grid">
      @for (m of moods; track m.n; let i = $index) {
        <a class="mood-card rv" [go]="['/shop']" [goQ]="{ q: m.q }" [attr.data-d]="i * 0.08">
          <span class="arch-frame"><app-pic [name]="m.img" [alt]="m.n + ' collection outfit'" [w]="600" [h]="820" /></span>
          <h3>{{ m.n }}</h3><p>{{ m.p }}</p><span class="mood-go">Shop {{ m.n }} <span class="arr">→</span></span>
        </a>
      }
    </div>
  </div></section>`
})
export class MoodsComponent { moods = MOODS; }
