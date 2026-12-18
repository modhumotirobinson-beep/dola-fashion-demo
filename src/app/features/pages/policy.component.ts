import { Component, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { HeadComponent } from '../../shared/head.component';
import { DOLA } from '../../core/data/catalog';

@Component({
  selector: 'app-policy', standalone: true, imports: [HeadComponent],
  template: `
  <main class="page" data-page="policy"><div class="wrap">
    <app-head [level]="1" [eyebrow]="'Dola Fashion'" [lead]="pol.intro">{{ pol.title }}</app-head>
    <article class="prose">
      @for (s of pol.sections; track s[0]) { <h2 class="h-display h-3">{{ s[0] }}</h2><p>{{ s[1] }}</p> }
      <p class="demo-note"><span class="demo-tag">Demo</span> This is a prototype summary. The live site must publish a legally reviewed version.</p>
    </article>
  </div></main>`
})
export class PolicyComponent {
  pol: { title: string; intro: string; sections: string[][] } = DOLA.POLICIES[inject(ActivatedRoute).snapshot.data['key']] ?? DOLA.POLICIES['about'];
}
