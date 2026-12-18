import { Component, EventEmitter, Input, Output } from '@angular/core';

export interface NavItem { id: string; label: string; badge?: string | number; group?: string; }

/** Shared sidebar layout for the Account, Admin, Staff and POS portals. */
@Component({
  selector: 'app-portal-shell', standalone: true,
  template: `
  <main class="portal" [attr.data-portal]="kind">
    <div class="portal-top"><button type="button" class="btn btn-ghost btn-sm portal-menu" (click)="open = !open" [attr.aria-expanded]="open">☰ Menu</button><div><small class="p-cat">{{ kind }}</small><h1 class="portal-h">{{ title }}</h1></div><ng-content select="[top]"/></div>
    <div class="portal-body">
      <nav class="portal-nav" [class.open]="open" [attr.aria-label]="title + ' sections'">
        @for (n of items; track n.id; let i = $index) {
          @if (n.group && (i === 0 || items[i - 1].group !== n.group)) { <p class="pn-group">{{ n.group }}</p> }
          <button type="button" class="pn-item" [class.on]="active === n.id" [attr.aria-current]="active === n.id ? 'page' : null" (click)="pick(n.id)">{{ n.label }}@if (n.badge) { <span class="pn-badge">{{ n.badge }}</span> }</button>
        }
      </nav>
      <section class="portal-main" aria-live="polite"><ng-content/></section>
    </div>
  </main>`
})
export class PortalShellComponent {
  @Input() kind = 'Portal'; @Input() title = ''; @Input() items: NavItem[] = []; @Input() active = '';
  @Output() activeChange = new EventEmitter<string>(); open = false;
  pick(id: string) { this.active = id; this.activeChange.emit(id); this.open = false; window.scrollTo({ top: 0, behavior: 'smooth' }); }
}
