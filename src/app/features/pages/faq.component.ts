import { Component, signal } from '@angular/core';
import { HeadComponent } from '../../shared/head.component';
import { DOLA } from '../../core/data/catalog';

@Component({
  selector: 'app-faq', standalone: true, imports: [HeadComponent],
  template: `
  <main class="page" data-page="faq"><div class="wrap">
    <app-head [level]="1" eyebrow="FAQ" lead="Short, honest answers about measuring, paying and delivery.">Questions, <span class="accent">answered</span></app-head>
    @for (f of faqs; track f.q; let i = $index) { <div class="acc" [class.open]="open() === i"><button type="button" (click)="open.set(open() === i ? -1 : i)" [attr.aria-expanded]="open() === i"><span>{{ f.q }}</span><span class="chev" aria-hidden="true">▾</span></button><div class="acc-body"><div class="acc-in"><p>{{ f.a }}</p></div></div></div> }
  </div></main>`
})
export class FaqComponent { faqs: { q: string; a: string }[] = DOLA.FAQS; open = signal(0); }
