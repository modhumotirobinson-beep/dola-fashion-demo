import { Component, OnInit, inject, signal } from '@angular/core';
import { UiService } from '../core/services/ui.service';

/** First-visit loader: the DOLA wordmark with a gold thread drawing under it. */
@Component({
  selector: 'app-loader',
  standalone: true,
  template: `
  @if (!gone()) {
    <div class="dola-loader" [class.out]="out()" role="status" aria-label="Loading Dola Fashion">
      <img src="assets/img/dola-logo-transparent.png" alt="Dola Fashion" width="260" height="73">
      <svg viewBox="0 0 220 20" class="dl-thread" aria-hidden="true"><path d="M2 10 C 40 -2, 70 22, 110 10 S 180 -2, 218 10"/></svg>
      <span class="dl-line">Fashion designed around you</span>
    </div>
  }`
})
export class LoaderComponent implements OnInit {
  private ui = inject(UiService);
  out = signal(false); gone = signal(false);
  ngOnInit() {
    const ms = this.ui.reduced ? 250 : 1250;
    setTimeout(() => { this.out.set(true); this.ui.loaded.set(true); setTimeout(() => this.gone.set(true), 650); }, ms);
  }
}
