import { Component, HostListener, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { CONTACT, fmtBDT } from '../core/data/catalog';
import { StoreService } from '../core/services/store.service';
import { UiService } from '../core/services/ui.service';
import { SocialIconComponent } from './social-icon.component';
import { GoDirective } from '../shared/directives';

/** Scroll thread, back-to-top, WhatsApp floating button, bag pill, toasts and the page curtain. */
@Component({
  selector: 'app-floating',
  standalone: true,
  imports: [SocialIconComponent, GoDirective],
  template: `
  <div class="scroll-thread" [class.show]="p() > 0.004" aria-hidden="true"><i [style.transform]="'scaleX(' + p() + ')'"></i></div>

  <a class="fab-wa" [href]="c.wa" target="_blank" rel="noopener noreferrer" aria-label="Chat with Dola Fashion on WhatsApp" [class.lift]="showPill()">
    <app-social-icon id="whatsapp"/><span class="fab-wa-tip">Chat on WhatsApp</span>
  </a>

  <button class="back-top" type="button" [class.show]="y() > 700" (click)="top()" aria-label="Back to top">
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>
  </button>

  @if (showPill()) {
    <a class="bag-pill show-pill" [go]="['/bag']" id="bagPill">
      <span class="bag-pill-total">{{ total() }}</span><span class="bag-pill-label">View bag · {{ store.count() }}</span>
    </a>
  }

  <div class="toast-stack" aria-live="polite">
    @for (t of ui.toasts(); track t.id) {
      <div class="toast" [class.out]="t.out" role="status">
        <span class="t-check"><svg width="14" height="14" viewBox="0 0 24 24" fill="none"><path d="M4 12.5l5 5L20 6.5" stroke="#fff" stroke-width="3" stroke-linecap="round"/></svg></span>
        <div><b>{{ t.title }}</b><p>{{ t.msg }}</p></div><span class="t-bar"></span>
      </div>
    }
  </div>
  <div class="curtain-transition" [class.on]="ui.curtain()" aria-hidden="true"></div>`
})
export class FloatingComponent {
  ui = inject(UiService); store = inject(StoreService); private router = inject(Router);
  c = CONTACT; y = signal(0); p = signal(0);
  total = () => fmtBDT(this.store.totals().total);
  showPill = () => this.store.count() > 0 && !this.router.url.startsWith('/bag') && !this.router.url.startsWith('/checkout');
  @HostListener('window:scroll') @HostListener('window:resize') upd() {
    const max = document.documentElement.scrollHeight - innerHeight;
    this.y.set(scrollY); this.p.set(max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0);
  }
  top() { window.scrollTo({ top: 0, behavior: this.ui.reduced ? 'auto' : 'smooth' }); }
}
