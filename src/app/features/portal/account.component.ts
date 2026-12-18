import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { BdtPipe } from '../../shared/bdt.pipe';
import { GoDirective } from '../../shared/directives';
import { PicComponent } from '../../shared/pic.component';
import { DOLA, productOf } from '../../core/data/catalog';
import { RoleService } from '../../core/services/role.service';
import { StoreService } from '../../core/services/store.service';
import { BookingService } from '../../core/services/booking.service';
import { PortalGateComponent } from './portal-gate.component';
import { NavItem, PortalShellComponent } from './portal-shell.component';
import { MEASURE_DEFAULTS } from './account.data';

@Component({
  selector: 'app-account', standalone: true, imports: [FormsModule, BdtPipe, GoDirective, PicComponent, PortalGateComponent, PortalShellComponent],
  template: `
  @if (!rs.can('account')) { <app-portal-gate title="My account" portal="account" /> } @else {
  <app-portal-shell kind="My account" [title]="label()" [items]="nav" [active]="sec()" (activeChange)="sec.set($event)">
    <div top><span class="sim-flag">Demo account · Nusrat Jahan</span></div>
    @switch (sec()) {
      @case ('overview') {
        <div class="kpis"><div class="kpi"><small>Orders</small><b>{{ orders().length }}</b></div><div class="kpi"><small>Upcoming appointments</small><b>{{ appts().length }}</b></div><div class="kpi"><small>Saved measurements</small><b>{{ profiles().length }}</b></div><div class="kpi"><small>Wishlist</small><b>{{ store.wishlist().length }}</b></div></div>
        <div class="p-card"><h2>Latest order</h2>@if (orders()[0]; as o) { <p><b>{{ o.id }}</b> · {{ o.status }} · {{ o.total | bdt }}</p><a class="btn btn-gold btn-sm" [go]="['/tracking']" [goQ]="{ id: o.id }">Track this order</a> }</div>
        <div class="p-card"><h2>Quick actions</h2><div class="card-actions"><a class="btn btn-gold" [go]="['/book']">Book home measurement</a><a class="btn btn-ghost" [go]="['/designs']">Browse designs</a><a class="btn btn-ghost" [go]="['/shop']">Shop</a></div></div>
      }
      @case ('profile') {
        <div class="p-card"><h2>My profile</h2>
          <div class="field"><label for="pf-n">Full name</label><input id="pf-n" class="input" [(ngModel)]="profile.name" maxlength="60"></div>
          <div class="field"><label for="pf-p">Mobile</label><input id="pf-p" class="input" [(ngModel)]="profile.phone" maxlength="16" inputmode="tel"></div>
          <div class="field"><label for="pf-e">Email</label><input id="pf-e" class="input" type="email" [(ngModel)]="profile.email" maxlength="80"></div>
          @if (err()) { <small class="field-err" role="alert">{{ err() }}</small> }
          <button type="button" class="btn btn-gold" (click)="saveProfile()">Save profile</button>
          <p class="price-note">Your measurements and phone number are private. Only the staff assigned to your order can see what they need.</p></div>
      }
      @case ('addresses') {
        <div class="p-card"><h2>My addresses</h2>
          @for (a of addrs(); track a.id) { <div class="sum-line"><span><b>{{ a.label }}</b> — {{ a.text }}, {{ a.area }}</span><button type="button" class="link-btn danger" (click)="delAddr(a.id)">Remove</button></div> }
          <h3 style="margin-top:18px">Add address</h3>
          <div class="field"><label for="ad-l">Label</label><input id="ad-l" class="input" [(ngModel)]="na.label" placeholder="Home, Office…" maxlength="20"></div>
          <div class="field"><label for="ad-a">Area</label><select id="ad-a" class="input" [(ngModel)]="na.area">@for (a of areas; track a) { <option>{{ a }}</option> }</select></div>
          <div class="field"><label for="ad-t">Full address</label><textarea id="ad-t" class="input" rows="2" [(ngModel)]="na.text" maxlength="200"></textarea></div>
          @if (err()) { <small class="field-err" role="alert">{{ err() }}</small> }
          <button type="button" class="btn btn-gold" (click)="addAddr()">Save address</button></div>
      }
      @case ('measurements') {
        <div class="p-card"><h2>My measurement profiles</h2><p class="price-note">Each profile keeps its own history. A new measurement creates a new version; old versions are never overwritten. Measurements can be reused for {{ reuse }} days.</p>
          @for (p of profiles(); track p.id) {
            <div class="p-card" style="margin-top:12px"><h3>{{ p.name }} <span class="st ok">v{{ p.versions.length }}</span></h3>
              <p class="price-note">Fit preference: {{ p.fit }} · last measured {{ p.versions[0].date }} by {{ p.versions[0].staff }} · {{ p.versions[0].by }}</p>
              <div class="chip-row"><button type="button" class="btn btn-ghost btn-sm" (click)="openProfile.set(openProfile() === p.id ? '' : p.id)">{{ openProfile() === p.id ? 'Hide' : 'View' }} values &amp; history</button>
                <button type="button" class="btn btn-ghost btn-sm" (click)="requestUpdate(p.id)">Request re-measure</button><a class="btn btn-ghost btn-sm" [go]="['/book']">Use in a booking</a><button type="button" class="link-btn danger" (click)="delProfile(p.id)">Delete profile</button></div>
              @if (openProfile() === p.id) {
                <div class="tbl-wrap" style="margin-top:10px"><table class="dt"><thead><tr><th>Measurement</th>@for (v of p.versions; track v.n) { <th>v{{ v.n }} ({{ v.date }})</th> }</tr></thead><tbody>
                  @for (k of keys; track k) { <tr><td>{{ k }}</td>@for (v of p.versions; track v.n) { <td>{{ v.values[k] }}″</td> }</tr> }</tbody></table></div> }
            </div> }
        </div>
      }
      @case ('appointments') {
        <div class="p-card"><h2>My appointments</h2>
          @for (a of appts(); track a.id) { <div class="sum-line"><span><b>{{ a.id }}</b> · {{ a.service === 'home' ? 'Home measurement' : a.service === 'outlet' ? 'Outlet measurement' : 'Existing measurement' }} · {{ a.date }} · {{ a.slot }}{{ a.service === 'home' ? ' · ' + a.area : '' }}</span><span class="st ok">{{ a.status }}</span></div> }
          @if (!appts().length) { <p class="empty">No appointments yet.</p> }
          <a class="btn btn-gold" [go]="['/book']">Book a new appointment</a></div>
      }
      @case ('orders') {
        <div class="p-card"><h2>My orders</h2><div class="tbl-wrap"><table class="dt"><thead><tr><th>Order</th><th>Type</th><th>Date</th><th class="num">Total</th><th>Status</th><th></th></tr></thead><tbody>
          @for (o of orders(); track o.id) { <tr><td>{{ o.id }}</td><td>{{ o.custom ? 'Custom' : 'Ready-made' }}</td><td>{{ o.date }}</td><td class="num">{{ o.total | bdt }}</td><td><span class="st info">{{ o.status }}</span></td><td><a class="btn btn-ghost btn-sm" [go]="['/tracking']" [goQ]="{ id: o.id }">Track</a></td></tr> }</tbody></table></div></div>
      }
      @case ('tracking') {
        <div class="p-card"><h2>Order tracking</h2><p>Custom orders move through Confirmed → Measurement → Design Approval → Production → QC → Packaging → Delivery. Ready-made orders move Pending → Confirmed → Processing → Shipped → Delivered.</p>
          <div class="chip-row">@for (o of orders(); track o.id) { <a class="chip" [go]="['/tracking']" [goQ]="{ id: o.id }">{{ o.id }}</a> }</div></div>
      }
      @case ('designs') {
        <div class="p-card"><h2>My designs</h2><p class="price-note">Designs you saved or ordered, each with its Design ID.</p>
          <div class="chip-row">@for (d of myDesigns; track d.id) { <a class="chip" [go]="['/book']" [goQ]="{ design: d.id }">{{ d.id }} · {{ d.name }}</a> }</div></div>
      }
      @case ('wishlist') {
        <div class="p-card"><h2>Wishlist</h2>
          @if (!store.wishlist().length) { <p class="empty">Tap the heart on a product to save it here.</p> }
          <div class="grid-cards">@for (id of store.wishlist(); track id) { <article class="card"><div class="p-media"><app-pic [name]="prod(id).img" [alt]="prod(id).name" cls="p-img" [w]="400" [h]="520" [tag]="null" /></div><div class="p-body"><h3 class="p-name">{{ prod(id).name }}</h3>
            <div class="card-actions"><a class="btn btn-gold btn-sm" [go]="['/product', id]">View</a><button type="button" class="btn btn-ghost btn-sm" (click)="store.toggleWish(id)">Remove</button></div></div></article> }</div></div>
      }
      @case ('payments') {
        <div class="p-card"><h2>Payment history</h2><p class="price-note">Sample records. Real payments are verified on the server with bKash, Nagad or the card gateway.</p>
          <div class="tbl-wrap"><table class="dt"><thead><tr><th>Date</th><th>Order</th><th>Method</th><th class="num">Amount</th><th>Status</th></tr></thead><tbody>
            @for (p of payments(); track p.ref) { <tr><td>{{ p.date }}</td><td>{{ p.order }}</td><td>{{ p.method }}</td><td class="num">{{ p.amount | bdt }}</td><td><span class="st ok">{{ p.status }}</span></td></tr> }</tbody></table></div></div>
      }
      @case ('returns') {
        <div class="p-card"><h2>Return, exchange or alteration</h2>
          <div class="field"><label for="rt-o">Order</label><select id="rt-o" class="input" [(ngModel)]="rq.order">@for (o of orders(); track o.id) { <option>{{ o.id }}</option> }</select></div>
          <div class="field"><label for="rt-t">Request type</label><select id="rt-t" class="input" [(ngModel)]="rq.type"><option>Return</option><option>Exchange</option><option>Alteration</option></select></div>
          <div class="field"><label for="rt-r">What happened?</label><textarea id="rt-r" class="input" rows="3" maxlength="300" [(ngModel)]="rq.reason"></textarea></div>
          @if (err()) { <small class="field-err" role="alert">{{ err() }}</small> }
          <button type="button" class="btn btn-gold" (click)="sendReturn()">Send request</button>
          @for (r of returns(); track r.id) { <div class="sum-line"><span><b>{{ r.id }}</b> · {{ r.type }} · {{ r.order }}</span><span class="st warn">Under review</span></div> }</div>
      }
      @case ('support') {
        <div class="p-card"><h2>Support</h2><div class="field"><label for="sp-s">Subject</label><input id="sp-s" class="input" [(ngModel)]="tk.subject" maxlength="80"></div>
          <div class="field"><label for="sp-m">Message</label><textarea id="sp-m" class="input" rows="4" maxlength="400" [(ngModel)]="tk.msg"></textarea></div>
          @if (err()) { <small class="field-err" role="alert">{{ err() }}</small> }
          <button type="button" class="btn btn-gold" (click)="sendTicket()">Send message</button><p class="price-note">Demo: the message is listed below and is not sent anywhere.</p>
          @for (t of tickets(); track t.id) { <div class="sum-line"><span><b>{{ t.id }}</b> · {{ t.subject }}</span><span class="st warn">Open</span></div> }</div>
      }
    }
  </app-portal-shell>
  @if (toast()) { <div class="toast-demo" role="status">{{ toast() }}</div> }
  }`
})
export class AccountComponent {
  rs = inject(RoleService); store = inject(StoreService); private bk = inject(BookingService);
  reuse = DOLA.MEASURE.reuseDays; areas: string[] = DOLA.ALL_AREAS; err = signal(''); toast = signal(''); sec = signal('overview'); openProfile = signal('');
  keys = MEASURE_DEFAULTS.map((m) => m[0]);
  nav: NavItem[] = [['overview', 'Overview'], ['profile', 'My profile'], ['addresses', 'My addresses'], ['measurements', 'My measurements'], ['appointments', 'My appointments'], ['orders', 'My orders'], ['tracking', 'Order tracking'], ['designs', 'My designs'], ['wishlist', 'Wishlist'], ['payments', 'Payment history'], ['returns', 'Return & exchange'], ['support', 'Support']].map((n) => ({ id: n[0], label: n[1] }));
  label() { return this.nav.find((n) => n.id === this.sec())!.label; }
  profile = { name: 'Nusrat Jahan', phone: '01712345678', email: 'nusrat@example.com' };
  addrs = signal([{ id: 1, label: 'Home', area: 'Gulshan', text: 'House 12, Road 5, Gulshan 1' }, { id: 2, label: 'Office', area: 'Banani', text: 'Level 4, Road 11, Banani' }]);
  na = { label: '', area: 'Gulshan', text: '' };
  profiles = signal<any[]>([
    { id: 'p1', name: 'Regular Fit', fit: 'Regular', versions: [{ n: 2, date: '12 Nov', staff: 'ST-01 Rima A.', by: 'Customer approved', values: this.vals(0) }, { n: 1, date: '02 Sep', staff: 'ST-03 Nasrin H.', by: 'Customer approved', values: this.vals(-0.75) }] },
    { id: 'p2', name: 'Loose Fit', fit: 'Loose', versions: [{ n: 1, date: '02 Oct', staff: 'ST-01 Rima A.', by: 'Customer approved', values: this.vals(1.5) }] },
    { id: 'p3', name: 'Special Occasion Fit', fit: 'Slim', versions: [{ n: 1, date: '20 Nov', staff: 'ST-02 Sabina K.', by: 'Admin approved', values: this.vals(-0.5) }] }]);
  private vals(d: number) { return Object.fromEntries(MEASURE_DEFAULTS.map((m) => [m[0], Math.round(((m[1] as number) + (m[2] ? d : 0)) * 4) / 4])); }
  orders = computed(() => { const o = this.store.lastOrder(); const base = [{ id: 'DF-26101', custom: true, date: '11 Dec', total: 6850, status: 'Production' }, { id: 'DF-26102', custom: false, date: '09 Dec', total: 3465, status: 'Shipped' }, { id: 'DF-26106', custom: false, date: '02 Dec', total: 5400, status: 'Delivered' }];
    return o ? [{ id: o.id, custom: o.custom, date: 'Today', total: o.total, status: o.custom ? 'Confirmed' : 'Pending' }, ...base] : base; });
  appts = computed(() => [{ id: 'DF-BK-10031', service: 'home', date: '19 Dec', slot: DOLA.SLOTS[0], area: 'Gulshan', status: 'Confirmed' }, ...this.bk.bookings().filter((b) => b.name !== 'Demo customer').map((b) => ({ ...b }))]);
  payments = computed(() => this.orders().map((o, i) => ({ date: o.date, order: o.id, method: ['bKash (simulated)', 'Cash on delivery', 'Card (simulated)', 'Nagad (simulated)'][i % 4], amount: o.custom ? Math.round(o.total / 2) : o.total, status: o.status === 'Pending' ? 'Awaiting' : 'Paid', ref: o.id + i })));
  returns = signal<any[]>([]); rq = { order: 'DF-26106', type: 'Return', reason: '' }; tickets = signal<any[]>([]); tk = { subject: '', msg: '' };
  myDesigns = (DOLA.DESIGNS as any[]).slice(0, 4);
  prod(id: string) { return productOf(id); }
  say(t: string) { this.toast.set(t); setTimeout(() => this.toast.set(''), 3200); }
  saveProfile() { this.err.set(''); if (this.profile.name.trim().length < 2) return this.err.set('Enter your full name.'); if (!/^(\+?880|0)1[3-9]\d{8}$/.test(this.profile.phone.replace(/[\s-]/g, ''))) return this.err.set('Enter a valid Bangladesh mobile number.'); if (this.profile.email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(this.profile.email)) return this.err.set('Enter a valid email address.'); this.say('Profile saved (demo — in this browser only).'); }
  addAddr() { this.err.set(''); if (!this.na.label.trim() || this.na.text.trim().length < 8) return this.err.set('Add a label and a full address.'); this.addrs.update((l) => [...l, { id: Date.now(), ...this.na }]); this.na = { label: '', area: 'Gulshan', text: '' }; this.say('Address saved.'); }
  delAddr(id: number) { this.addrs.update((l) => l.filter((a) => a.id !== id)); }
  delProfile(id: string) { if (confirm('Delete this measurement profile and its history? This cannot be undone.')) this.profiles.update((l) => l.filter((p) => p.id !== id)); }
  requestUpdate(id: string) { this.say('Re-measure requested. We would call you to confirm a time (demo).'); }
  sendReturn() { this.err.set(''); if (this.rq.reason.trim().length < 5) return this.err.set('Tell us briefly what happened.'); this.returns.update((l) => [{ id: 'RQ-' + (100 + l.length + 1), ...this.rq }, ...l]); this.rq.reason = ''; this.say('Request recorded (demo).'); }
  sendTicket() { this.err.set(''); if (!this.tk.subject.trim() || this.tk.msg.trim().length < 5) return this.err.set('Add a subject and a message.'); this.tickets.update((l) => [{ id: 'TK-' + (200 + l.length + 1), subject: this.tk.subject }, ...l]); this.tk = { subject: '', msg: '' }; this.say('Message recorded (demo — not sent).'); }
}
