import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HeadComponent } from '../../shared/head.component';
import { GoDirective } from '../../shared/directives';
import { DOLA } from '../../core/data/catalog';
import { COACH, GROUPS, MARK_Y, PERSONAS, Persona, generate, keyOf, range, toCm } from './measure-lab.data';

interface Version { v: number; date: string; persona: string; unit: 'in' | 'cm'; values: Record<string, number>; approved: boolean; staff: string; }
const KEY = 'dola-ng-measure-v1';

@Component({
  selector: 'app-measure-lab', standalone: true, imports: [HeadComponent, GoDirective, FormsModule],
  template: `
  <main class="page" data-page="measure-lab"><div class="wrap">
    <app-head [level]="1" eyebrow="Measurement demo" lead="A simulated home visit: pick a sample customer, take the measurements the way our specialist would, get the customer's approval, and keep a version history.">Try a <span class="accent">measurement visit</span></app-head>
    <p class="note-box" role="note"><b>Simulated.</b> The sample customer, the one-time code and the saved versions exist only in this browser. In the live system measurements are stored in an encrypted database, shown only to the assigned staff member and the customer.</p>

    <ol class="steps field-steps" aria-label="Visit status">@for (s of fieldSteps; track s; let i = $index) { <li class="step" [class.done]="i < fs()" [class.on]="i === fs()"><span class="dot">{{ i < fs() ? '✓' : i + 1 }}</span><span class="step-name">{{ s }}</span>@if (stamps()[i]) { <small class="stamp">{{ stamps()[i] }}</small> }</li> }</ol>

    <div class="ml-grid">
      <section class="card ml-main">
        <div class="ml-top">
          <div><p class="q-label">Sample customer</p><div class="chip-row">@for (p of personas; track p.id) { <button type="button" class="chip" [class.is-on]="persona().id === p.id" [disabled]="fs() >= 6" (click)="choose(p)">{{ p.label }}</button> }</div><small class="hint">{{ persona().note }}</small></div>
          <div><p class="q-label">Unit</p><div class="chip-row"><button type="button" class="chip" [class.is-on]="unit() === 'in'" (click)="unit.set('in')">Inches</button><button type="button" class="chip" [class.is-on]="unit() === 'cm'" (click)="unit.set('cm')">Centimetres</button></div></div>
        </div>

        @if (fs() < 4) {
          <div class="empty-box"><h3>Visit {{ fs() === 0 ? 'assigned' : 'in progress' }}</h3><p>{{ intro[fs()] }}</p><button type="button" class="btn btn-gold" (click)="advanceVisit()">{{ cta[fs()] }}</button></div>
        } @else {
          <div class="chip-row ml-tabs" role="tablist">@for (g of groups; track g) { <button type="button" role="tab" class="chip" [class.is-on]="group() === g" [attr.aria-selected]="group() === g" (click)="setGroup(g)">{{ g }}</button> }</div>
          <div class="ml-body">
            <div class="ml-fig">
              <svg viewBox="0 0 200 400" role="img" [attr.aria-label]="'Body diagram. The highlighted line shows where to measure: ' + field()">
                <path class="body" d="M100 24c-13 0-22 10-22 24 0 11 6 20 14 24l-2 10c-18 4-34 10-40 22l-8 62c-1 10 14 12 16 3l6-46 8-10c2 26 2 46-2 64l-6 24c-6 22-4 44 0 60l10 118c1 8 6 10 14 10s8-4 8-10l6-100 6 100c0 6 2 10 8 10s13-2 14-10l10-118c4-16 6-38 0-60l-6-24c-4-18-4-38-2-64l8 10 6 46c2 9 17 7 16-3l-8-62c-6-12-22-18-40-22l-2-10c8-4 14-13 14-24 0-14-9-24-22-24z"/>
                @for (m of marks(); track m.f) {
                  <g class="mk" [class.on]="m.f === field()" (click)="select(m.f)" (keydown.enter)="select(m.f)" tabindex="0" role="button" [attr.aria-label]="'Measure ' + m.f">
                    <line x1="46" x2="154" [attr.y1]="m.y" [attr.y2]="m.y"/><circle cx="154" [attr.cy]="m.y" r="7"/><rect x="0" [attr.y]="m.y - 9" width="200" height="18" fill="transparent"/>
                  </g>
                }
              </svg>
            </div>
            <div class="ml-form">
              <div class="coach" role="note"><b>{{ field() }}</b><p>{{ coach() }}</p></div>
              <div class="ml-fields">
                @for (f of fieldsOf(); track f) {
                  <div class="field ml-field" [class.is-active]="f === field()"><label [for]="'m-' + f">{{ f }} ({{ unit() }})</label>
                    <input [id]="'m-' + f" class="input" type="number" step="0.25" inputmode="decimal" [disabled]="fs() >= 6" [ngModel]="show(f)" (ngModelChange)="update(f, $event)" (focus)="select(f)">
                    @if (issue(f)) { <small class="field-err" role="alert">{{ issue(f) }}</small> } @else if (drift(f)) { <small class="hint warn">{{ drift(f) }}</small> }
                  </div>
                }
              </div>
              <div class="card-actions"><button type="button" class="btn btn-ghost btn-sm" [disabled]="fs() >= 6" (click)="remeasure()">Re-measure (adds tape noise)</button><button type="button" class="btn btn-ghost btn-sm" (click)="print()">Print measurement sheet</button></div>
              @if (problems().length) { <ul class="problems">@for (p of problems(); track p) { <li class="field-err">{{ p }}</li> }</ul> }
              @if (fs() === 4) { <button type="button" class="btn btn-gold btn-block" [disabled]="problems().length > 0" (click)="submitForm()">Complete measurement form</button> }
            </div>
          </div>
        }

        @if (fs() === 6) {
          <div class="note-box big" role="status"><h3>Customer approval</h3>
            <p>The customer reviews every value on her own phone, then enters the code she receives. Demo code: <b>{{ otp }}</b> (in the live app this is sent by SMS and never shown to staff).</p>
            <div class="coupon-form"><input class="input" inputmode="numeric" maxlength="6" [(ngModel)]="code" name="otp" aria-label="Approval code" placeholder="6-digit code"><button type="button" class="btn btn-gold" (click)="approve()">Approve measurements</button></div>
            @if (otpErr()) { <small class="field-err" role="alert">{{ otpErr() }}</small> }
          </div>
        }
        @if (fs() === 7) { <div class="note-box big" role="status"><h3>Approved by customer</h3><p>Version {{ versions().length ? versions()[0].v : 1 }} is locked. Submit it for admin approval, then complete the visit.</p><button type="button" class="btn btn-gold" (click)="advanceVisit()">Submit measurement</button></div> }
        @if (fs() === 8) { <div class="note-box big" role="status"><h3>Submitted — awaiting admin check</h3><p>The measurement is attached to the order and the production team can only see it after the admin verifies it.</p><button type="button" class="btn btn-gold" (click)="advanceVisit()">Complete visit</button></div> }
        @if (fs() >= 9) { <div class="note-box big" role="status"><h3>Visit complete</h3><p>Measurements are saved as a version and can be reused for orders for {{ reuse }} days.</p><div class="card-actions"><a class="btn btn-gold" [go]="['/book']">Book a real appointment</a><button type="button" class="btn btn-ghost" (click)="restart()">Start again</button></div></div> }
      </section>

      <aside class="card ml-side">
        <h2 class="h-display h-3">Version history</h2>
        @if (!versions().length) { <p class="empty">No saved versions yet. Complete a visit to save version 1.</p> }
        @for (v of versions(); track v.v) {
          <div class="ver"><b>Version {{ v.v }}</b> <span class="badge badge-status">{{ v.approved ? 'Approved' : 'Draft' }}</span><small>{{ v.date }} · {{ v.persona }} · staff {{ v.staff }}</small>
            <small>Bust {{ v.values['Upper Body.Bust'] }}″ · Waist {{ v.values['Upper Body.Waist'] }}″ · Hip {{ v.values['Upper Body.Hip'] }}″</small></div>
        }
        <p class="price-note">New measurements never overwrite an old version, so any order can point to the exact numbers used.</p>
        @if (versions().length) { <button type="button" class="btn btn-ghost btn-sm" (click)="clear()">Clear demo history</button> }
      </aside>
    </div>

    <section class="ml-sheet" aria-label="Measurement sheet">
      <h2>DOLA FASHION — Measurement sheet</h2>
      <p>{{ persona().label }} · {{ persona().note }} · units: {{ unit() }} · {{ today }}</p>
      @for (g of groups; track g) { <h3>{{ g }}</h3><table><tbody>@for (f of fieldList(g); track f) { <tr><td>{{ f }}</td><td>{{ show(f, g) }}</td></tr> }</tbody></table> }
      <p>Measured by: verified staff {{ staffName }} · Customer approval: {{ fs() >= 7 ? 'Approved with one-time code' : 'Pending' }} · Simulated demo data.</p>
    </section>
  </div></main>`
})
export class MeasureLabComponent {
  groups = GROUPS; personas = PERSONAS; fieldSteps: string[] = DOLA.TRACKING.fieldSteps; reuse = DOLA.MEASURE.reuseDays; staffName = 'ST-01 (Rima A.)'; today = new Date().toLocaleDateString('en-GB');
  intro = ['A booking is assigned to a verified female specialist. She sees only the customer’s first name, area and slot.', 'The specialist accepts, then calls the customer to confirm the time.', 'Customer confirms by phone. The specialist travels to the address.', 'She arrives, shows her Dola ID card, and starts the visit.'];
  cta = ['Accept assignment', 'Contact customer', 'Confirm appointment', 'Start visit'];
  persona = signal<Persona>(PERSONAS[1]); unit = signal<'in' | 'cm'>('in'); group = signal(GROUPS[0]); field = signal('Bust');
  take = signal(0); values = signal<Record<string, number>>(generate(PERSONAS[1])); prev = signal<Record<string, number> | null>(null);
  fs = signal(0); stamps = signal<string[]>([]); otp = String(100000 + Math.floor(Math.random() * 899999)); code = ''; otpErr = signal('');
  versions = signal<Version[]>(this.load());

  fieldsOf = computed(() => this.fieldList(this.group()));
  coach = computed(() => COACH[this.field()] ?? 'Keep the tape snug but not tight, level with the floor.');
  marks = computed(() => this.fieldsOf().map((f) => ({ f, y: MARK_Y[f] ?? 200 })));
  problems = computed(() => {
    const v = this.values(); const p: string[] = []; const u = (k: string) => v[k];
    if (u('Upper Body.Bust') < u('Upper Body.Under Bust') + 4) p.push('Bust must be at least 4″ larger than under bust.');
    if (u('Upper Body.Hip') < u('Upper Body.Waist') + 4) p.push('Hip must be at least 4″ larger than waist.');
    if (u('Lower Body.Knee') > u('Lower Body.Thigh')) p.push('Knee cannot be larger than thigh.');
    for (const g of GROUPS) for (const f of this.fieldList(g)) { const m = this.issue(f, g); if (m) p.push(`${g}: ${m}`); }
    return [...new Set(p)];
  });

  fieldList(g: string): string[] { return (DOLA.MEASURE.groups as any)[g]; }
  private load(): Version[] { try { const s = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(s) ? s : []; } catch { return []; } }
  private save() { try { localStorage.setItem(KEY, JSON.stringify(this.versions())); } catch { /* ignore */ } }
  private stamp() { return new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }); }

  show(f: string, g = this.group()) { const n = this.values()[keyOf(g, f)]; return this.unit() === 'in' ? n : toCm(n); }
  update(f: string, raw: unknown) {
    const n = Number(raw); if (!Number.isFinite(n)) return;
    const inch = this.unit() === 'in' ? n : n / 2.54; const k = keyOf(this.group(), f);
    this.values.update((v) => { const o = { ...v, [k]: Math.round(inch * 4) / 4 }; /* paired values stay equal across garments */
      if (['Waist', 'Hip'].includes(f)) { o[keyOf('Upper Body', f)] = o[k]; o[keyOf('Lower Body', f)] = o[k]; o[keyOf('Dress', f)] = o[k]; }
      if (f === 'Bust' || f === 'Chest') { o[keyOf('Upper Body', 'Bust')] = o[k]; o[keyOf('Dress', 'Chest')] = o[k]; } return o; });
  }
  issue(f: string, g = this.group()): string {
    const n = this.values()[keyOf(g, f)]; const [lo, hi] = range(f);
    return n < lo || n > hi ? `${f} looks wrong (usually ${lo}–${hi}″). Check the tape and re-measure.` : '';
  }
  drift(f: string): string {
    const p = this.prev(); if (!p) return ''; const k = keyOf(this.group(), f); const d = this.values()[k] - (p[k] ?? this.values()[k]);
    return Math.abs(d) > 1.5 ? `Changed ${d > 0 ? '+' : ''}${d}″ since the last version. Confirm with the customer.` : '';
  }
  setGroup(g: string) { this.group.set(g); this.field.set(this.fieldList(g)[0]); }
  select(f: string) { this.field.set(f); }
  choose(p: Persona) { this.persona.set(p); this.take.set(0); this.values.set(generate(p)); }
  remeasure() { this.take.update((t) => t + 1); this.values.set(generate(this.persona(), this.take())); }
  advanceVisit() { this.stamps.update((s) => { const n = [...s]; n[this.fs()] = this.stamp(); return n; }); this.fs.update((x) => x + 1); if (this.fs() === 4) { const last = this.versions()[0]; this.prev.set(last ? last.values : null); } }
  submitForm() { if (this.problems().length) return; this.stamps.update((s) => { const n = [...s]; n[4] = this.stamp(); n[5] = this.stamp(); return n; }); this.fs.set(6); }
  approve() {
    if (this.code.trim() !== this.otp) { this.otpErr.set('That code does not match. Check the code and try again.'); return; }
    this.otpErr.set(''); this.stamps.update((s) => { const n = [...s]; n[6] = this.stamp(); return n; });
    const v: Version = { v: this.versions().length + 1, date: new Date().toLocaleDateString('en-GB'), persona: this.persona().label, unit: this.unit(), values: { ...this.values() }, approved: true, staff: 'ST-01' };
    this.versions.update((l) => [v, ...l]); this.save(); this.fs.set(7);
  }
  print() { document.body.classList.add('printing-sheet'); setTimeout(() => { window.print(); document.body.classList.remove('printing-sheet'); }, 50); }
  restart() { this.fs.set(0); this.stamps.set([]); this.code = ''; this.otp = String(100000 + Math.floor(Math.random() * 899999)); this.values.set(generate(this.persona(), this.take())); }
  clear() { this.versions.set([]); this.save(); }
}
