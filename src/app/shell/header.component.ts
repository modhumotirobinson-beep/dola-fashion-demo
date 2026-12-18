import { Component, HostListener, inject, signal } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs';
import { StoreService } from '../core/services/store.service';
import { UiService } from '../core/services/ui.service';
import { GoDirective } from '../shared/directives';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [GoDirective],
  template: `
  <header class="site-header" [class.scrolled]="scrolled()" id="siteHeader">
    <nav class="pill-nav" aria-label="Main">
      <button class="icon-btn nav-burger" type="button" (click)="ui.menuOpen.set(!ui.menuOpen())" [attr.aria-expanded]="ui.menuOpen()" aria-label="Open menu">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h10" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" fill="none"/></svg>
      </button>
      <a class="brand" [go]="['/']" aria-label="Dola Fashion home"><img src="assets/img/dola-logo-transparent.png" alt="Dola Fashion" width="150" height="42"></a>
      <ul class="nav-links" [class.open]="ui.menuOpen()">
        @for (n of links; track n.path) {
          <li><a [go]="[n.path]" [class.on]="active(n.path)">{{ n.label }}</a></li>
        }
        <li class="menu-foot"><a class="btn btn-gold" [go]="['/book']">Book Home Measurement</a></li>
      </ul>
      <div class="nav-actions">
        <button class="icon-btn" type="button" (click)="ui.searchOpen.set(!ui.searchOpen())" aria-label="Search">
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" stroke="currentColor" stroke-width="1.8" fill="none"/><path d="M20 20l-3.5-3.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>
        </button>
        <a class="icon-btn" [go]="['/shop']" [goQ]="{ wish: 1 }" aria-label="Wishlist">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7-4.5-9-9c-1.2-2.8.6-6 3.6-6C9 5 12 8 12 8s3-3 5.4-3C20.4 5 22.2 8.2 21 11c-2 4.5-9 9-9 9z" stroke="currentColor" stroke-width="1.7" fill="none"/></svg>
          @if (store.wishlist().length) { <span class="count-badge">{{ store.wishlist().length }}</span> }
        </a>
        <a class="icon-btn" [go]="['/bag']" aria-label="Shopping bag" id="bagBtn">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 8h14l-1.2 12H6.2L5 8z" stroke="currentColor" stroke-width="1.7" fill="none"/><path d="M9 8V6a3 3 0 0 1 6 0v2" stroke="currentColor" stroke-width="1.7" fill="none"/></svg>
          @if (store.count()) { <span class="count-badge" [class.pop]="pop()">{{ store.count() }}</span> }
        </a>
        <a class="btn btn-gold btn-sm nav-cta" [go]="['/book']">Book Measurement</a>
      </div>
    </nav>
    @if (ui.searchOpen()) {
      <div class="search-panel">
        <form (submit)="search($event, q.value)" role="search">
          <label class="sr-only" for="searchInput">Search products and designs</label>
          <input #q id="searchInput" type="search" maxlength="60" placeholder="Search three piece, kurti, gown…" autocomplete="off" autofocus>
          <button class="btn btn-dark btn-sm" type="submit">Search</button>
        </form>
      </div>
    }
  </header>`
})
export class HeaderComponent {
  ui = inject(UiService); store = inject(StoreService); private router = inject(Router);
  scrolled = signal(false); url = signal('/'); pop = signal(false);
  links = [
    { path: '/', label: 'Home' }, { path: '/shop', label: 'Shop' }, { path: '/designs', label: 'Design Gallery' },
    { path: '/custom-tailoring', label: 'Custom Tailoring' }, { path: '/outlet', label: 'Outlet' }, { path: '/contact', label: 'Contact' }
  ];
  constructor() {
    this.router.events.pipe(filter((e) => e instanceof NavigationEnd)).subscribe((e: any) => this.url.set(e.urlAfterRedirects.split(/[?#]/)[0] || '/'));
    let last = this.store.bagPulse();
    setInterval(() => { const n = this.store.bagPulse(); if (n !== last) { last = n; this.pop.set(false); setTimeout(() => this.pop.set(true)); } }, 200);
  }
  @HostListener('window:scroll') onScroll() { this.scrolled.set(window.scrollY > 24); }
  active(p: string) { const u = this.url(); return p === '/' ? u === '/' : u === p || u.startsWith(p + '/'); }
  search(e: Event, v: string) { e.preventDefault(); this.ui.go(['/shop'], { queryParams: { q: v.trim() || null } }); }
}
