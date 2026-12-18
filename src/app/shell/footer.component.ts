import { Component, inject, signal } from '@angular/core';
import { CONTACT, OUTLET } from '../core/data/catalog';
import { UiService } from '../core/services/ui.service';
import { GoDirective } from '../shared/directives';
import { SocialIconComponent } from './social-icon.component';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [GoDirective, SocialIconComponent],
  template: `
  <footer class="site-footer">
    <div class="foot-ghost" aria-hidden="true">DOLA</div>
    <div class="wrap foot-top">
      <div class="foot-grid">
        <div>
          <img class="foot-logo" src="assets/img/dola-logo-transparent.png" alt="Dola Fashion" width="220" height="62" loading="lazy">
          <p class="foot-tag">Your Style. Your Size. Your Identity.</p>
          <p class="foot-blurb">Women’s three piece, kurti, dress and bridal outfits, measured at home by female staff and stitched in Dhaka.</p>
          <p class="mt-16"><a [href]="c.tel" class="foot-phone">{{ c.phone }}</a><br><span class="foot-addr">{{ o.place }} · {{ o.hours }}</span></p>
          <nav class="foot-social" aria-label="Social media">
            <a [href]="c.facebook" target="_blank" rel="noopener noreferrer" aria-label="Facebook"><app-social-icon id="facebook"/></a>
            <a [href]="c.instagram" target="_blank" rel="noopener noreferrer" aria-label="Instagram"><app-social-icon id="instagram"/></a>
            <a [href]="c.tiktok" target="_blank" rel="noopener noreferrer" aria-label="TikTok"><app-social-icon id="tiktok"/></a>
            <a [href]="c.wa" target="_blank" rel="noopener noreferrer" aria-label="WhatsApp"><app-social-icon id="whatsapp"/></a>
          </nav>
        </div>
        <nav class="foot-col" aria-label="Shop"><h4>Shop</h4>
          <a [go]="['/shop']" [goQ]="{ cat: 'Three Piece' }">Three Piece</a><a [go]="['/shop']" [goQ]="{ cat: 'Kurti' }">Kurti</a>
          <a [go]="['/shop']" [goQ]="{ cat: 'Dresses' }">Dresses</a><a [go]="['/shop']" [goQ]="{ cat: 'Custom Outfits' }">Custom &amp; Bridal</a>
          <a [go]="['/shop']" [goQ]="{ cat: 'Accessories' }">Accessories</a><a [go]="['/shop']">All pieces</a><a [go]="['/collections']">Collections</a></nav>
        <nav class="foot-col" aria-label="Explore"><h4>Explore</h4>
          <a [go]="['/about']">Our story</a><a [go]="['/designs']">Design Gallery</a>
          <a [go]="['/']" goFragment="look">Try the Look</a><a [go]="['/']" goFragment="fabric">Pick a Fabric</a>
          <a [go]="['/']" goFragment="rack">The Rack</a><a [go]="['/measure-lab']">Measurement demo</a></nav>
        <nav class="foot-col" aria-label="Support"><h4>Support</h4>
          <a [go]="['/book']">Book home measurement</a><a [go]="['/measure-guide']">Measure guide</a>
          <a [go]="['/tracking']">Track order</a><a [go]="['/faq']">FAQ</a>
          <a [go]="['/contact']">Contact</a><a [go]="['/outlet']">Outlet</a><a [go]="['/measure-lab']">Measurement demo</a><a [go]="['/demo-notes']">Demo notes</a></nav>
        <nav class="foot-col" aria-label="Legal"><h4>Legal</h4>
          <a [go]="['/delivery']">Delivery</a><a [go]="['/returns']">Return &amp; exchange</a>
          <a [go]="['/privacy']">Privacy</a><a [go]="['/terms']">Terms</a></nav>
      </div>
      <div class="foot-news foot-news-wrap">
        <h4 class="foot-h4">The Dola letter</h4>
        <p>New fabrics, Eid slots and fitting days — once in a while, never noisy. Demo newsletter: nothing is sent anywhere yet.</p>
        <form class="news-form" (submit)="join($event, email.value); email.value = ''" novalidate>
          <input #email class="input" [class.err]="err()" type="email" maxlength="120" placeholder="Your email address" aria-label="Email address" required>
          <button class="btn btn-gold" type="submit">Join the letter</button>
        </form>
        <small class="news-err" role="alert">{{ err() }}</small>
      </div>
    </div>
    <div class="wrap foot-bottom">
      <span>© {{ year }} Dola Fashion. Demo website — prices, reviews, photos and outlet details are samples; orders and payments are simulated.</span>
      <span><a [go]="['/privacy']">Privacy</a> · <a [go]="['/delivery']">Delivery</a> · <a [go]="['/faq']">FAQ</a></span>
    </div>
  </footer>`
})
export class FooterComponent {
  c = CONTACT; o = OUTLET; year = new Date().getFullYear(); err = signal('');
  private ui = inject(UiService);
  join(e: Event, v: string) {
    e.preventDefault();
    const m = v.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(m)) { this.err.set('Please enter a complete email address, like name@example.com.'); return; }
    this.err.set('');
    this.ui.toast('You are on the list', 'Demo only — no email was sent. Thank you for joining.');
  }
}
