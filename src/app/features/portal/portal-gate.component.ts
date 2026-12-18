import { Component, Input, inject } from '@angular/core';
import { GoDirective } from '../../shared/directives';
import { ROLE_DEFS, RoleId, RoleService } from '../../core/services/role.service';

/** Shown when the demo role has no access to a portal. The live system returns 401/403 from the API instead. */
@Component({
  selector: 'app-portal-gate', standalone: true, imports: [GoDirective],
  template: `
  <main class="page" data-page="gate"><div class="wrap">
    <div class="note-box big" role="alert"><h1 class="h-display h-2">{{ title }} is for signed-in staff</h1>
      <p>You are viewing the demo as <b>{{ rs.def().label }}</b>. Choose a role that can open this area — or use the <b>View as</b> menu in the top bar at any time.</p>
      <p class="price-note">Demo only: the real system uses login with JWT and refresh tokens, and the API checks the role on every request.</p>
      <div class="chip-row">@for (r of options; track r.id) { <button type="button" class="chip" (click)="rs.set(r.id, false)">{{ r.label }}</button> }</div>
      <a class="btn btn-ghost" [go]="['/']">Back to the store</a></div>
  </div></main>`
})
export class PortalGateComponent {
  @Input() title = 'This area'; @Input() portal = 'admin'; rs = inject(RoleService);
  get options() { return ROLE_DEFS.filter((r) => r.portals.includes(this.portal)); }
}
