import { Component } from '@angular/core';
import { HeadComponent } from '../../shared/head.component';
import { GoDirective } from '../../shared/directives';

@Component({
  selector: 'app-demo-notes', standalone: true, imports: [HeadComponent, GoDirective],
  template: `
  <main class="page" data-page="demo-notes"><div class="wrap">
    <app-head [level]="1" eyebrow="For office review" lead="What is real in this prototype, what is simulated, and what we need from you to replace it.">Demo notes &amp; <span class="accent">simulation register</span></app-head>
    <section class="p-card"><h2>Simulated in this prototype</h2><div class="tbl-wrap"><table class="dt"><thead><tr><th>Area</th><th>In this demo</th><th>In the live system</th></tr></thead><tbody>
      @for (r of sim; track r[0]) { <tr><td><b>{{ r[0] }}</b></td><td>{{ r[1] }}</td><td>{{ r[2] }}</td></tr> }</tbody></table></div></section>
    <section class="p-card"><h2>Please give us (to replace placeholders)</h2><div class="tbl-wrap"><table class="dt"><thead><tr><th>Item</th><th>Where it appears</th><th>Status</th></tr></thead><tbody>
      @for (r of need; track r[0]) { <tr><td><b>{{ r[0] }}</b></td><td>{{ r[1] }}</td><td><span class="st warn">Needed</span></td></tr> }</tbody></table></div>
      <p class="price-note">Phone, WhatsApp, email and social links live in one file: <code>src/app/site.config.ts</code>. Change them there and rebuild.</p></section>
    <section class="p-card"><h2>Try the demo as each role</h2><p>Use the <b>View as</b> menu in the top bar. The live system uses login with JWT and refresh tokens; the API checks the role on every request.</p>
      <div class="card-actions"><a class="btn btn-gold" [go]="['/admin']">Admin</a><a class="btn btn-ghost" [go]="['/account']">Customer account</a><a class="btn btn-ghost" [go]="['/staff']">Staff</a><a class="btn btn-ghost" [go]="['/pos']">POS</a><a class="btn btn-ghost" [go]="['/measure-lab']">Measurement demo</a></div></section>
  </div></main>`
})
export class DemoNotesComponent {
  sim: string[][] = [
    ['Payments (bKash, Nagad, card, bank, advance)', 'Buttons and totals work; no money moves and no gateway is called.', 'Server-side verification with each gateway before an order is confirmed.'],
    ['SMS, email and WhatsApp messages', 'Confirmation text is shown on screen only. The WhatsApp button opens a chat link.', 'SMS provider, email service and WhatsApp Business API send from the server.'],
    ['Staff roster and double-booking prevention', 'Four sample staff; the rule (verified female staff only, one person per slot) is enforced in the browser.', 'Enforced in the database with a unique constraint, so two people cannot book the same slot.'],
    ['Order and booking tracking', 'Sample orders; “Simulate next stage” moves a custom or ready-made order along its workflow.', 'Stages change only when staff update them in the admin and production portals.'],
    ['Measurement codes (customer approval)', 'A one-time code is shown on screen.', 'Sent by SMS to the customer; staff never see it.'],
    ['Orders, bookings, measurements, wishlist, role', 'Kept in this browser only (localStorage / IndexedDB). Clearing the browser erases them.', 'Stored in SQL Server 2022; measurements encrypted and visible only to assigned staff.'],
    ['Admin, Account, Staff and POS portals', 'Working interface on sample data; edits stay in the browser.', 'ASP.NET Core 10 API with JWT, refresh tokens and role-based access.'],
    ['Reports export', 'CSV is generated from the demo tables; PDF uses the browser print dialog.', 'Server-generated PDF and Excel files.'],
    ['Photos, prices, reviews, stock', 'Client photos (front views only), sample prices, sample reviews and stock.', 'Real catalogue entered by your team in the admin.'],
    ['Meta Pixel, Conversions API, GA4', 'Not connected.', 'Connected with your account IDs.']
  ];
  need: string[][] = [
    ['Real phone number and WhatsApp number', 'Top bar, footer, floating WhatsApp button, contact and outlet pages'],
    ['Facebook, Instagram and TikTok page links', 'Top bar and footer'],
    ['Business email address', 'Contact page and footer'],
    ['Outlet shop number and floor', 'Outlet page'],
    ['bKash, Nagad and card gateway merchant accounts', 'Checkout and booking payment'],
    ['SMS provider and WhatsApp Business API account', 'Booking confirmations, delivery updates'],
    ['Meta Pixel ID and GA4 measurement ID', 'Tracking and campaign reporting'],
    ['Photo rights, plus back and side photos for each product', 'Product gallery'],
    ['Final prices, stitching charges and delivery fees', 'Shop, builder, booking']
  ];
}
