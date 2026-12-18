import { Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { HeadComponent } from '../../shared/head.component';
import { PicComponent } from '../../shared/pic.component';
import { GoDirective } from '../../shared/directives';
import { BdtPipe } from '../../shared/bdt.pipe';
import { DOLA, designOf, fabricOf } from '../../core/data/catalog';
import { Design } from '../../core/models';
import { PricingService } from '../../core/services/pricing.service';
import { BookingRec, BookingService, STAFF, Staff, dateISO } from '../../core/services/booking.service';
import { UiService } from '../../core/services/ui.service';

const STEPS = ['Service', 'Dress category', 'Design', 'Fabric & style', 'Your details', 'Confirm'];
type Service = 'home' | 'existing' | 'outlet';
const CAT_MAP: Record<string, string> = { 'Three Piece': 'Three Piece', Kurti: 'Kurti', Dress: 'Dress', 'Other Custom Outfit': 'Other Custom Outfit' };

@Component({
  selector: 'app-book', standalone: true, imports: [HeadComponent, PicComponent, GoDirective, BdtPipe, FormsModule],
  template: `
  <main class="page" data-page="book"><div class="wrap">
  @if (done(); as dn) {
    <app-head [level]="1" eyebrow="Booked" lead="Keep your booking ID — you will need it to reschedule.">Your appointment is <span class="accent">confirmed</span></app-head>
    <div class="note-box big confirm-box rv" role="status">
      <h2>Booking confirmed (demo)</h2>
      <p class="booking-id">{{ dn.rec.id }}</p>
      <p>{{ svcLabel(dn.rec.service) }} on <b>{{ prettyDate(dn.rec.date) }}</b>, <b>{{ dn.rec.slot }}</b>{{ dn.rec.service === 'home' ? ' — ' + dn.rec.area : dn.rec.service === 'outlet' ? ' — Jamuna Future Park' : '' }}.</p>
      @if (dn.staff) { <p>Your measurement specialist is <b>{{ dn.staff.name }}</b> (verified female staff, ID {{ dn.staff.id }}). She will call you before arriving and shows her Dola ID card at the door.</p> }
      <p>Booking charge due now: <b>{{ dn.rec.advance | bdt }}</b>{{ d().payment === 'later' ? ' — you chose to pay at the visit' : ' (simulated payment — nothing was charged)' }}. Estimated outfit: <b>{{ dn.rec.total | bdt }}</b>.</p>
      <p class="price-note">A real confirmation SMS or WhatsApp would be sent from the live server. This demo stores your booking in this browser only.</p>
      <div class="card-actions"><a class="btn btn-gold" [go]="['/measure-lab']">Preview the measurement visit</a><button type="button" class="btn btn-ghost" (click)="reset()">Book another</button></div>
    </div>
  } @else {
    <app-head [level]="1" eyebrow="Book" lead="Six short steps. The price you see here is the price you pay.">Book your <span class="accent">fitting</span></app-head>
    <ol class="steps book-steps">@for (s of steps; track s; let i = $index) { <li class="step" [class.on]="step() === i + 1" [class.done]="step() > i + 1"><span class="dot">{{ step() > i + 1 ? '✓' : i + 1 }}</span><span class="step-name">{{ s }}</span></li> }</ol>
    <div class="progress book-progress" role="progressbar" aria-valuemin="0" aria-valuemax="100" [attr.aria-valuenow]="pct()"><span class="progress-fill" [style.width.%]="pct()"></span></div>
    <div class="wizard"><div class="book-box card step-in">
      @switch (step()) {
        @case (1) {
          <h2 class="h-display h-3">Choose a <span class="accent">service</span></h2>
          <div class="opt-grid">
            @for (s of services; track s.id) { <button type="button" class="opt-card" [class.is-on]="d().service === s.id" (click)="set({ service: s.id })"><b>{{ s.label }}</b><small>{{ s.note }}</small><small class="price">{{ s.fee ? (s.fee | bdt) + ' visit' : 'Free' }}</small></button> }
          </div>
          @if (d().service === 'home') { <p class="price-note">A verified female specialist visits you at home in 8 Dhaka areas. The visit fee is adjusted against a confirmed order.</p> }
        }
        @case (2) {
          <h2 class="h-display h-3">Dress <span class="accent">category</span></h2>
          <div class="opt-grid">@for (c of cats; track c) { <button type="button" class="opt-card cat-card" [class.is-on]="d().category === c" (click)="set({ category: c, designId: '' })"><b>{{ c }}</b><small>Stitching from {{ stitch(c) | bdt }}</small></button> }</div>
        }
        @case (3) {
          <h2 class="h-display h-3">Select a <span class="accent">design</span></h2>
          <div class="chip-row">@for (m of modes; track m[0]) { <button type="button" class="chip" [class.is-on]="d().designMode === m[0]" (click)="set({ designMode: m[0] })">{{ m[1] }}</button> }</div>
          @if (d().designMode === 'browse') {
            <div class="grid-cards book-designs">
              @for (x of designList(); track x.id) {
                <article class="card d-card" [class.selected]="d().designId === x.id"><div class="p-media"><button type="button" class="media-btn" (click)="pickDesign(x)" [attr.aria-label]="'Select ' + x.name"><app-pic [name]="x.img" [alt]="x.name" cls="p-img" [w]="400" [h]="520" [tag]="null" /></button></div>
                  <div class="p-body"><small class="p-cat">{{ x.id }}</small><h3 class="p-name">{{ x.name }}</h3><div class="p-price"><span class="price">from {{ pricing.designCardPrice(x.id) | bdt }}</span></div>
                    <button type="button" class="btn btn-sm" [class.btn-dark]="d().designId === x.id" [class.btn-gold]="d().designId !== x.id" (click)="pickDesign(x)">{{ d().designId === x.id ? 'Selected ✓' : 'Select' }}</button></div></article>
              }
            </div>
            @if (!designList().length) { <p class="empty">No gallery designs in this category yet — choose “Custom design request”.</p> }
          }
          @if (d().designMode === 'upload') {
            <div class="field"><label for="b-ref">Reference image</label><input id="b-ref" type="file" class="input" accept="image/*" (change)="ref($event)"></div>
            @if (refUrl()) { <img class="ref-preview" [src]="refUrl()" alt="Your reference image" width="220"> }
            <p class="price-note">Demo: the image stays in this browser. The live store uploads it to private storage visible only to the assigned team.</p>
          }
          @if (d().designMode === 'custom') {
            <div class="field"><label for="b-cust">Describe your design</label><textarea id="b-cust" class="input" rows="4" maxlength="400" [ngModel]="d().notes" (ngModelChange)="set({ notes: $event })" placeholder="Occasion, colours, embroidery, anything you have in mind…"></textarea></div>
          }
          @if (err()['design']) { <small class="field-err" role="alert">{{ err()['design'] }}</small> }
        }
        @case (4) {
          <h2 class="h-display h-3">Fabric &amp; <span class="accent">style</span></h2>
          <p class="q-label">Fabric</p>
          <div class="fabric-grid fabric-grid--img">@for (f of fabrics; track f.id) { <button type="button" class="fabric-mini" [class.is-on]="d().fabricId === f.id" [attr.aria-pressed]="d().fabricId === f.id" (click)="set({ fabricId: f.id })">
            @if (f.img) { <app-pic [name]="f.img" [alt]="f.name + ' fabric swatch'" cls="fm-img" [w]="240" [h]="180" [tag]="null" /> }
            <b>{{ f.name }}</b><small>{{ f.pricePerYard ? (f.pricePerYard | bdt) + ' / yard' : 'Your fabric' }}</small></button> }</div>
          @if (fabricInfo(); as fi) { <div class="note-box fabric-info" role="status"><b>{{ fi.name }}.</b> {{ fi.note }}<small>{{ fi.composition }} · {{ fi.weight }} · {{ fi.width }}</small><small>Care: {{ fi.care }}</small></div> }
          <p class="q-label">Colour</p>
          <div class="swatch-row">@for (c of colours; track c.name) { <button type="button" class="swatch" [class.is-on]="d().colour === c.name" [style.background]="c.hex" [title]="c.name" [attr.aria-label]="c.name" [attr.aria-pressed]="d().colour === c.name" (click)="set({ colour: c.name })"></button> }</div>
          <p class="price-note">Colour: <b>{{ d().colour }}</b></p>
          @for (g of groups; track g.k) {
            <p class="q-label">{{ g.label }}</p>
            <div class="chip-row">@for (o of g.items; track o.id) { <button type="button" class="chip" [class.is-on]="opt(g.k) === o.id" (click)="setOpt(g.k, o.id)">{{ o.name }}{{ o.price ? ' ' + (o.price > 0 ? '+' : '−') + '৳' + abs(o.price) : '' }}</button> }</div>
          }
          <div class="note-box"><b>What happens at the visit?</b> Our verified female specialist measures 20+ points, you approve each value with a one-time code, and the measurements are saved for 180 days. <a [go]="['/measure-lab']">Try the simulated visit</a> · <a [go]="['/measure-guide']">Measure guide</a></div>
          <div class="field"><label for="b-notes">Additional instructions</label><textarea id="b-notes" class="input" rows="3" maxlength="300" [ngModel]="d().designMode === 'custom' ? '' : d().notes" (ngModelChange)="set({ notes: $event })" [disabled]="d().designMode === 'custom'" placeholder="Optional"></textarea></div>
        }
        @case (5) {
          <h2 class="h-display h-3">Your <span class="accent">details</span></h2>
          <div class="field"><label for="b-name">Full name *</label><input id="b-name" class="input" [ngModel]="d().name" (ngModelChange)="set({ name: $event })" maxlength="60" autocomplete="name">@if (err()['name']) { <small class="field-err" role="alert">{{ err()['name'] }}</small> }</div>
          <div class="field"><label for="b-phone">Mobile number *</label><input id="b-phone" class="input" [ngModel]="d().phone" (ngModelChange)="set({ phone: $event })" maxlength="16" inputmode="tel" autocomplete="tel" placeholder="01XXXXXXXXX">@if (err()['phone']) { <small class="field-err" role="alert">{{ err()['phone'] }}</small> }</div>
          <div class="field"><label for="b-email">Email (optional)</label><input id="b-email" class="input" type="email" [ngModel]="d().email" (ngModelChange)="set({ email: $event })" maxlength="80" autocomplete="email">@if (err()['email']) { <small class="field-err" role="alert">{{ err()['email'] }}</small> }</div>
          @if (d().service === 'home') {
            <div class="field"><label for="b-area">Area *</label><select id="b-area" class="input" [ngModel]="d().area" (ngModelChange)="set({ area: $event, slot: '' })">@for (a of zones; track a) { <option>{{ a }}</option> }</select>
              <small class="hint">Not in this list? Choose Outlet measurement at Jamuna Future Park.</small></div>
            <div class="field"><label for="b-addr">Address *</label><textarea id="b-addr" class="input" rows="2" maxlength="200" [ngModel]="d().address" (ngModelChange)="set({ address: $event })" autocomplete="street-address"></textarea>@if (err()['address']) { <small class="field-err" role="alert">{{ err()['address'] }}</small> }</div>
          }
          @if (d().service !== 'existing') {
            <div class="field"><label for="b-date">Preferred date *</label><input id="b-date" class="input" type="date" [min]="minDate" [max]="maxDate" [ngModel]="d().date" (ngModelChange)="set({ date: $event, slot: '' })"></div>
            <p class="q-label">Preferred time slot *</p>
            <div class="chip-row slot-row">@for (s of slots; track s) { <button type="button" class="chip" [class.is-on]="d().slot === s" [disabled]="!free(s)" [attr.aria-pressed]="d().slot === s" (click)="set({ slot: s })">{{ s }}{{ free(s) ? '' : ' · Fully booked' }}</button> }</div>
            @if (d().service === 'home') { <p class="price-note">Slots show as full when no verified female staff member covering {{ d().area }} is free — the same person can never be booked twice for one slot.</p> }
            @if (err()['slot']) { <small class="field-err" role="alert">{{ err()['slot'] }}</small> }
          } @else {
            <div class="field"><label for="b-prof">Saved measurement to reuse</label><select id="b-prof" class="input" [ngModel]="d().notes" (ngModelChange)="set({ notes: $event })"><option value="Regular Fit">Regular Fit · measured 12 Nov (demo)</option><option value="Loose Fit">Loose Fit · measured 02 Oct (demo)</option></select>
              <small class="hint">Measurements from the last 180 days can be reused. You can view or delete them from your account.</small></div>
          }
        }
        @case (6) {
          <h2 class="h-display h-3">Review &amp; <span class="accent">confirm</span></h2>
          <div class="sum-box">
            <div class="sum-line"><span>Service</span><b>{{ svcLabel(d().service) }}</b></div>
            <div class="sum-line"><span>Category</span><b>{{ d().category }}</b></div>
            <div class="sum-line"><span>Design</span><b>{{ designName() }}</b></div>
            <div class="sum-line"><span>Fabric · colour</span><b>{{ fabricName() }} · {{ d().colour }}</b></div>
            <div class="sum-line"><span>Style</span><b>{{ opt('neckline') }} / {{ opt('sleeve') }} / {{ opt('length') }}</b></div>
            @if (d().service !== 'existing') { <div class="sum-line"><span>Appointment</span><b>{{ prettyDate(d().date) }} · {{ d().slot }}</b></div> }
            @if (d().service === 'home') { <div class="sum-line"><span>Address</span><b>{{ d().address }}, {{ d().area }}</b></div> }
            <div class="sum-line"><span>Customer</span><b>{{ d().name }} · {{ d().phone }}</b></div>
          </div>
          <div class="sum-box">
            @for (l of math().lines; track l.label) { <div class="sum-line"><span>{{ l.label }}</span><b>{{ l.amount | bdt }}</b></div> }
            <div class="sum-line total"><span>Estimated outfit</span><b>{{ math().unit | bdt }}</b></div>
            @if (visit()) { <div class="sum-line"><span>Service charge (home visit)</span><b>{{ visit() | bdt }}</b></div> }
          </div>
          <p class="q-label">Payment option</p>
          <div class="opt-grid">
            <button type="button" class="opt-card" [class.is-on]="d().payment === 'now'" (click)="set({ payment: 'now' })"><b>Pay {{ due() | bdt }} now</b><small>{{ bridal() ? '50% bridal advance + visit' : 'Booking advance + visit fee' }} · bKash / Nagad / card (simulated)</small></button>
            <button type="button" class="opt-card" [class.is-on]="d().payment === 'later'" [disabled]="bridal()" (click)="set({ payment: 'later' })"><b>Pay at the visit</b><small>{{ bridal() ? 'Bridal orders need the advance' : 'Cash to the specialist · balance on delivery' }}</small></button>
          </div>
          <label class="check-line"><input type="checkbox" [ngModel]="d().consent" (ngModelChange)="set({ consent: $event })"> I agree that a verified female specialist may measure me and that my measurements are saved privately for my order. *</label>
          @if (err()['consent']) { <small class="field-err" role="alert">{{ err()['consent'] }}</small> }
          @if (err()['slot']) { <small class="field-err" role="alert">{{ err()['slot'] }}</small> }
          <p class="price-note">Demo: no payment is taken and no message is sent. A real booking is confirmed by the server after payment verification.</p>
        }
      }
      <div class="book-nav">
        @if (step() > 1) { <button type="button" class="btn btn-ghost" (click)="back()">Back</button> }
        @if (step() < 6) { <button type="button" class="btn btn-gold" (click)="next()">Continue</button> } @else { <button type="button" class="btn btn-gold" (click)="confirm()">Confirm appointment</button> }
      </div>
    </div>
    <aside class="wizard-side"><div class="note-box book-sum"><b>{{ math().unit | bdt }}</b> estimated outfit · {{ svcLabel(d().service) }}{{ visit() ? ' · visit ' + fmt(visit()) : '' }}</div>
      <div class="note-box"><b>Private &amp; safe.</b> Only verified female staff visit homes. Your measurements stay private and can be reused for 180 days.</div></aside></div>
  }
  </div></main>`
})
export class BookComponent {
  pricing = inject(PricingService); private bk = inject(BookingService); private ui = inject(UiService); private route = inject(ActivatedRoute);
  steps = STEPS; cats = ['Three Piece', 'Kurti', 'Dress', 'Other Custom Outfit']; fabrics = DOLA.FABRICS; zones: string[] = DOLA.ALL_AREAS.slice(0, 8); slots: string[] = DOLA.SLOTS;
  services = [
    { id: 'home' as Service, label: 'Home Measurement', note: 'We visit you — verified female staff', fee: 200 },
    { id: 'existing' as Service, label: 'Existing Measurement', note: 'Reuse a saved profile (last 180 days)', fee: 0 },
    { id: 'outlet' as Service, label: 'Outlet Measurement', note: 'Jamuna Future Park · daily 11 AM – 8 PM', fee: 0 }];
  modes = [['browse', 'Browse existing designs'], ['upload', 'Upload reference image'], ['custom', 'Custom design request']];
  groups = [{ k: 'neckline', label: 'Neckline', items: DOLA.OPTIONS.neckline }, { k: 'sleeve', label: 'Sleeve', items: DOLA.OPTIONS.sleeve }, { k: 'length', label: 'Dress length', items: DOLA.OPTIONS.length }];
  colours = DOLA.COLORS.slice(0, 10);
  minDate = dateISO(1); maxDate = dateISO(60);
  step = signal(1); err = signal<Record<string, string>>({}); refUrl = signal(''); done = signal<{ rec: BookingRec; staff: Staff | null } | null>(null);
  d = signal<any>({ service: 'home', category: 'Three Piece', designMode: 'browse', designId: '', fabricId: 'cotton-lawn', colour: 'Mustard', options: { neckline: 'round', sleeve: 'three-quarter', length: 'knee-length' }, notes: '', name: '', phone: '', email: '', address: '', area: 'Gulshan', date: dateISO(1), slot: '', payment: 'now', consent: false });
  pct = computed(() => Math.round((this.step() / 6) * 100));
  designList = computed(() => (DOLA.DESIGNS as Design[]).filter((x) => x.category === this.d().category));
  math = computed(() => this.pricing.outfit({ designId: this.d().designId || undefined, category: this.d().category, fabricId: this.d().fabricId, options: this.d().options }));
  visit = computed(() => (this.d().service === 'home' ? DOLA.homeVisitFee : 0));
  bridal = computed(() => { const x = this.d().designId ? designOf(this.d().designId) : null; return !!x?.bridal || this.d().category === 'Other Custom Outfit' && !!x?.bridal; });
  due = computed(() => this.bridal() ? Math.round((this.math().unit * DOLA.bridalAdvancePct) / 100) + this.visit() : DOLA.bookingAdvance + this.visit());
  constructor() {
    const q = this.route.snapshot.queryParamMap; const des = q.get('design'), fab = q.get('fabric'), cat = q.get('category');
    if (des) { const x = designOf(des); if (x && x.id === des) { this.set({ designId: x.id, category: x.category, fabricId: x.defaultFabricId, colour: x.color }); this.step.set(3); } }
    if (fab && DOLA.FABRICS.some((f: any) => f.id === fab)) { this.set({ fabricId: fab }); this.step.set(4); }
    if (cat && this.cats.includes(cat)) this.set({ category: cat });
  }
  set(p: any) { this.d.update((x: any) => ({ ...x, ...p })); }
  setOpt(k: string, v: string) { this.d.update((x: any) => ({ ...x, options: { ...x.options, [k]: v } })); }
  opt(k: string) { return this.d().options[k]; }
  stitch(c: string) { return DOLA.STITCHING[c] ?? 900; }
  abs(n: number) { return Math.abs(n); }
  fmt(n: number) { return '৳' + n.toLocaleString('en-IN'); }
  svcLabel(s: string) { return this.services.find((x) => x.id === s)?.label ?? s; }
  designName() { const m = this.d().designMode; return m === 'browse' && this.d().designId ? designOf(this.d().designId).name + ' (' + this.d().designId + ')' : m === 'upload' ? 'Reference image' : 'Custom design request'; }
  fabricInfo() { const f: any = fabricOf(this.d().fabricId); return f && f.composition ? f : null; }
  fabricName() { return fabricOf(this.d().fabricId).name; }
  prettyDate(iso: string) { return new Date(iso + 'T00:00:00').toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }); }
  free(slot: string) { const x = this.d(); return this.bk.available(x.service, x.date, slot, x.area); }
  pickDesign(x: Design) { this.set({ designId: x.id, fabricId: x.defaultFabricId, colour: x.color }); this.err.update((e) => ({ ...e, design: '' })); }
  ref(e: Event) { const f = (e.target as HTMLInputElement).files?.[0]; if (f) this.refUrl.set(URL.createObjectURL(f)); }
  validate(): boolean {
    const x = this.d(); const e: Record<string, string> = {};
    if (this.step() === 3) {
      if (x.designMode === 'browse' && !x.designId) e['design'] = 'Select a design, or choose another option above.';
      if (x.designMode === 'upload' && !this.refUrl()) e['design'] = 'Upload a reference image.';
      if (x.designMode === 'custom' && x.notes.trim().length < 5) e['design'] = 'Describe the design you have in mind.';
    }
    if (this.step() === 5) {
      if (x.name.trim().length < 2) e['name'] = 'Enter your full name.';
      if (!/^(\+?880|0)1[3-9]\d{8}$/.test(String(x.phone).replace(/[\s-]/g, ''))) e['phone'] = 'Enter a valid Bangladesh mobile number, like 01712345678.';
      if (x.email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(x.email)) e['email'] = 'Enter a valid email address or leave it empty.';
      if (x.service === 'home' && x.address.trim().length < 8) e['address'] = 'Enter your full address so the specialist can find you.';
      if (x.service !== 'existing' && !x.slot) e['slot'] = 'Choose a time slot.';
      if (x.service !== 'existing' && x.date < this.minDate) e['slot'] = 'Choose a date from tomorrow onwards.';
    }
    this.err.set(e); return !Object.keys(e).length;
  }
  next() { if (this.validate()) { this.step.update((s) => Math.min(6, s + 1)); window.scrollTo({ top: 120, behavior: 'smooth' }); } }
  back() { this.err.set({}); this.step.update((s) => Math.max(1, s - 1)); }
  confirm() {
    const x = this.d(); const e: Record<string, string> = {};
    if (!x.consent) e['consent'] = 'Please tick the consent box to continue.';
    if (Object.keys(e).length) { this.err.set(e); return; }
    const res = this.bk.confirm({ service: x.service, date: x.date, slot: x.slot, area: x.service === 'home' ? x.area : x.service === 'outlet' ? 'Jamuna Future Park' : '—',
      name: x.name, phoneMasked: String(x.phone).slice(0, 3) + '•••••' + String(x.phone).slice(-2), summary: this.designName(), total: this.math().unit, advance: x.payment === 'now' ? this.due() : 0 });
    if (!res) { this.err.set({ slot: 'That slot was just taken. Go back and pick another time.' }); this.step.set(5); return; }
    this.done.set(res); window.scrollTo({ top: 0 });
  }
  reset() { this.done.set(null); this.step.set(1); this.set({ slot: '', consent: false }); }
}
