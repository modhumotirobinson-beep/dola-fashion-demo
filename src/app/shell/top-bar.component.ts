import { Component, inject } from '@angular/core';
import { CONTACT, OUTLET } from '../core/data/catalog';
import { ROLE_DEFS, RoleId, RoleService } from '../core/services/role.service';
import { SocialIconComponent } from './social-icon.component';

@Component({
  selector: 'app-top-bar',
  standalone: true,
  imports: [SocialIconComponent],
  template: `
  <div class="top-bar" role="region" aria-label="Contact and social links">
    <a class="tb-phone" [href]="c.tel" aria-label="Call Dola Fashion">
      <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/></svg>
      <span>{{ c.phone }}</span>
    </a>
    <span class="tb-msg">Home measurement by female staff · Outlet open {{ o.hours.replace('Daily ', '') }}</span>
    <label class="tb-role"><span class="sr-only">View the demo as</span><select class="role-select" [value]="rs.role()" (change)="rs.set($any($event.target).value)" aria-label="View the demo as a role">
      @for (r of roles; track r.id) { <option [value]="r.id" [selected]="r.id === rs.role()">View as: {{ r.label }}</option> }</select></label>
    <span class="tb-demo" title="{{ demo }}">Demo</span>
    <nav class="tb-social" aria-label="Social media">
      <a [href]="c.facebook" target="_blank" rel="noopener noreferrer" aria-label="Dola Fashion on Facebook"><app-social-icon id="facebook"/></a>
      <a [href]="c.instagram" target="_blank" rel="noopener noreferrer" aria-label="Dola Fashion on Instagram"><app-social-icon id="instagram"/></a>
      <a [href]="c.tiktok" target="_blank" rel="noopener noreferrer" aria-label="Dola Fashion on TikTok"><app-social-icon id="tiktok"/></a>
      <a [href]="c.wa" target="_blank" rel="noopener noreferrer" aria-label="Chat with Dola Fashion on WhatsApp"><app-social-icon id="whatsapp"/></a>
    </nav>
  </div>`
})
export class TopBarComponent {
  c = CONTACT; o = OUTLET; rs = inject(RoleService); roles = ROLE_DEFS;
  demo = 'Design prototype with demo data — prices, reviews, photos and outlet details are samples.';
}
