import { Component, Input } from '@angular/core';
import { RevealDirective, SplitDirective } from './directives';

/** Section heading used on every page: eyebrow, split headline (projected), optional lead. */
@Component({
  selector: 'app-head',
  standalone: true,
  imports: [RevealDirective, SplitDirective],
  template: `<div class="sec-head rv" [class.center]="center">
    <span class="eyebrow" [class.center]="center">{{ eyebrow }}</span>
    @if (level === 1) { <h1 class="h-display h-1" data-split><ng-content /></h1> } @else { <h2 class="h-display h-1" data-split><ng-content /></h2> }
    @if (lead) { <p class="lead">{{ lead }}</p> }
  </div>`
})
export class HeadComponent {
  @Input() eyebrow = '';
  @Input() lead = '';
  @Input() center = false;
  /** 1 on a page's main heading, 2 for section headings */
  @Input() level: 1 | 2 = 2;
}
