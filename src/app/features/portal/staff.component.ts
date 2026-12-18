import { Component, computed, inject, signal } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DOLA } from '../../core/data/catalog';
import { RoleService } from '../../core/services/role.service';
import { dateISO } from '../../core/services/booking.service';
import { PortalGateComponent } from './portal-gate.component';
import { NavItem, PortalShellComponent } from './portal-shell.component';
import { BarsComponent } from './charts.component';

interface Visit { id: string; first: string; area: string; address: string; date: string; slot: string; step: number; group: 'today' | 'upcoming'; }
@Component({
  selector: 'app-staff', standalone: true, imports: [NgTemplateOutlet, FormsModule, PortalGateComponent, PortalShellComponent, BarsComponent],
  template: `
  @if (!rs.can('staff')) { <app-portal-gate title="The staff portal" portal="staff" /> } @else {
  <app-portal-shell [kind]="'Staff portal · ' + rs.def().label" [title]="label()" [items]="nav()" [active]="cur()" (activeChange)="sec.set($event)">
    <div top><span class="sim-flag">Demo · sample assignments</span></div>
    @switch (cur()) {
      @case ('today') {
        <div class="kpis"><div class="kpi"><small>Today</small><b>{{ list('today').length }}</b></div><div class="kpi"><small>Upcoming</small><b>{{ list('upcoming').length }}</b></div><div class="kpi"><small>Completed</small><b>{{ done().length }}</b></div></div>
        @for (v of list('today'); track v.id) { <ng-container *ngTemplateOutlet="card; context: { v: v }" /> }
        @if (!list('today').length) { <p class="empty">No visits today.</p> }
      }
      @case ('upcoming') { @for (v of list('upcoming'); track v.id) { <ng-container *ngTemplateOutlet="card; context: { v: v }" /> } }
      @case ('completed') { <div class="p-card"><h2>Completed visits</h2>@for (v of done(); track v.id) { <div class="sum-line"><span><b>{{ v.id }}</b> · {{ v.first }} · {{ v.area }} · {{ v.date }}</span><span class="st ok">Completed</span></div> }@if (!done().length) { <p class="empty">Finish a visit to see it here.</p> }</div> }
      @case ('tasks') {
        <div class="p-card"><h2>Production tasks</h2>@for (t of tasks(); track t.id) { <div class="task"><div><b>{{ t.id }} · {{ t.what }}</b><small>{{ t.order }} · due {{ t.due }}</small></div><span class="st" [class]="'st ' + (t.status === 'Done' ? 'ok' : t.status === 'In progress' ? 'info' : 'warn')">{{ t.status }}</span>
          @if (t.status !== 'Done') { <button type="button" class="btn btn-gold big-btn" (click)="advTask(t.id)">{{ t.status === 'To do' ? 'Start task' : 'Mark done' }}</button> }</div> }</div>
      }
      @case ('deliveries') {
        <div class="p-card"><h2>Parcels for {{ rs.def().label.toLowerCase() }}</h2>@for (d of dels(); track d.id) { <div class="task"><div><b>{{ d.id }} · {{ d.first }}</b><small>{{ d.area }} · {{ d.order }}{{ d.cod ? ' · collect ' + fmt(d.cod) + ' cash' : ' · prepaid' }}</small></div><span class="st" [class]="'st ' + (d.status === 'Delivered' ? 'ok' : 'warn')">{{ d.status }}</span>
          @if (d.status !== 'Delivered') { <button type="button" class="btn btn-gold big-btn" (click)="advDel(d.id)">{{ d.status === 'Packed' ? 'Picked up' : d.status === 'Picked up' ? 'Out for delivery' : 'Mark delivered' }}</button> }</div> }</div>
      }
      @case ('attendance') {
        <div class="p-card"><h2>Attendance</h2><p>Status: <b>{{ checkedIn() ? 'Checked in at ' + inAt() : 'Not checked in' }}</b></p><button type="button" class="btn btn-gold big-btn" (click)="toggleIn()">{{ checkedIn() ? 'Check out' : 'Check in' }}</button></div>
        <div class="p-card"><h2>Leave request</h2><div class="field"><label for="lv-f">From</label><input id="lv-f" class="input" type="date" [min]="today" [(ngModel)]="lv.from"></div><div class="field"><label for="lv-t">To</label><input id="lv-t" class="input" type="date" [min]="today" [(ngModel)]="lv.to"></div>
          <div class="field"><label for="lv-r">Reason</label><input id="lv-r" class="input" [(ngModel)]="lv.reason" maxlength="100"></div>@if (err()) { <small class="field-err" role="alert">{{ err() }}</small> }
          <button type="button" class="btn btn-gold" (click)="sendLeave()">Send request</button>@for (l of leaves(); track l.id) { <div class="sum-line"><span>{{ l.from }} → {{ l.to }} · {{ l.reason }}</span><span class="st warn">Pending</span></div> }</div>
      }
      @case ('performance') {
        <div class="kpis"><div class="kpi"><small>Visits this month</small><b>22</b></div><div class="kpi"><small>On-time arrival</small><b>95%</b></div><div class="kpi"><small>Measurement re-do rate</small><b>4%</b></div><div class="kpi"><small>Customer rating</small><b>4.8</b></div></div>
        <app-bars title="Visits per week (sample)" [data]="weeks" />
      }
    }
  </app-portal-shell>

  <ng-template #card let-v="v">
    <article class="p-card visit"><div class="visit-head"><div><b>{{ v.id }}</b><small>{{ v.date }} · {{ v.slot }}</small></div><span class="st info">{{ steps[v.step] ?? 'Done' }}</span></div>
      <p><b>{{ v.first }}</b> · {{ v.area }}</p>
      @if (v.step >= 1) { <p class="price-note">{{ v.address }}</p> } @else { <p class="price-note">Address is shown after you accept. Staff never see the customer’s personal phone number: calls go through the company line.</p> }
      <ol class="mini-steps">@for (s of steps; track s; let i = $index) { <li [class.done]="i < v.step" [class.now]="i === v.step">{{ s }}</li> }</ol>
      @if (v.step < 9) { <button type="button" class="btn btn-gold big-btn" (click)="act(v)">{{ steps[v.step] }}</button> }
    </article>
  </ng-template>

  @if (modal(); as m) {
    <div class="modal-scrim" (click)="modal.set(null)"><div class="modal" role="dialog" aria-modal="true" (click)="$event.stopPropagation()">
      @if (m.kind === 'form') { <h2>Measurement form — {{ m.v.first }}</h2><p class="price-note">Inches. Customer approval comes next.</p>
        @for (f of formKeys; track f) { <div class="field"><label [for]="'mf-' + f">{{ f }}</label><input [id]="'mf-' + f" class="input" type="number" step="0.25" [(ngModel)]="mf[f]"></div> }
        @if (err()) { <small class="field-err" role="alert">{{ err() }}</small> }
        <div class="card-actions"><button type="button" class="btn btn-gold" (click)="saveForm(m.v)">Save form</button><button type="button" class="btn btn-ghost" (click)="modal.set(null)">Cancel</button></div> }
      @if (m.kind === 'otp') { <h2>Customer approval</h2><p>The customer reviews the numbers on her phone and reads out the code. Demo code: <b>{{ otp }}</b> <span class="sim-flag">simulated</span></p>
        <div class="field"><label for="otp">Code</label><input id="otp" class="input" inputmode="numeric" maxlength="6" [(ngModel)]="code"></div>@if (err()) { <small class="field-err" role="alert">{{ err() }}</small> }
        <div class="card-actions"><button type="button" class="btn btn-gold" (click)="approve(m.v)">Confirm approval</button><button type="button" class="btn btn-ghost" (click)="modal.set(null)">Cancel</button></div> }
    </div></div>
  }
  @if (toast()) { <div class="toast-demo" role="status">{{ toast() }}</div> }
  }`
})
export class StaffComponent {
  rs = inject(RoleService); steps: string[] = DOLA.TRACKING.fieldSteps; sec = signal(''); today = dateISO(0);
  visits = signal<Visit[]>([
    { id: 'DF-BK-10031', first: 'Nusrat', area: 'Gulshan', address: 'House 12, Road 5, Gulshan 1', date: 'Today', slot: DOLA.SLOTS[0], step: 0, group: 'today' },
    { id: 'DF-BK-10036', first: 'Mim', area: 'Banani', address: 'Road 11, Banani', date: 'Today', slot: DOLA.SLOTS[2], step: 0, group: 'today' },
    { id: 'DF-BK-10040', first: 'Anika', area: 'Uttara', address: 'Sector 7, Uttara', date: 'Tomorrow', slot: DOLA.SLOTS[1], step: 0, group: 'upcoming' }]);
  tasks = signal([{ id: 'T-11', what: 'Cut panels — Chikan kurti', order: 'DF-26101', due: 'Today', status: 'To do' }, { id: 'T-12', what: 'Stitch sleeves — Anarkali set', order: 'DF-26105', due: 'Today', status: 'In progress' }, { id: 'T-13', what: 'Finishing & press', order: 'DF-26109', due: 'Tomorrow', status: 'To do' }]);
  dels = signal([{ id: 'PK-501', first: 'Farzana', area: 'Banani', order: 'DF-26102', cod: 0, status: 'Packed' }, { id: 'PK-504', first: 'Nadia', area: 'Mirpur', order: 'DF-26110', cod: 4250, status: 'Packed' }]);
  modal = signal<any>(null); toast = signal(''); err = signal(''); otp = String(100000 + Math.floor(Math.random() * 899999)); code = ''; formKeys = ['Shoulder', 'Bust', 'Under Bust', 'Waist', 'Hip', 'Sleeve Length']; mf: Record<string, number> = { Shoulder: 14.5, Bust: 36, 'Under Bust': 31, Waist: 30, Hip: 39, 'Sleeve Length': 21 };
  checkedIn = signal(false); inAt = signal(''); leaves = signal<any[]>([]); lv = { from: '', to: '', reason: '' };
  weeks = [{ label: 'W1', value: 5 }, { label: 'W2', value: 6 }, { label: 'W3', value: 4 }, { label: 'W4', value: 7 }];
  nav = computed<NavItem[]>(() => {
    const r = this.rs.role(); const base: NavItem[] = [{ id: 'attendance', label: 'Attendance & leave', group: 'Me' }, { id: 'performance', label: 'Monthly performance', group: 'Me' }];
    if (r === 'tailor') return [{ id: 'today', label: "Today's visits", badge: this.list('today').length, group: 'Measurement visits' }, { id: 'upcoming', label: 'Upcoming visits', group: 'Measurement visits' }, { id: 'completed', label: 'Completed visits', group: 'Measurement visits' }, { id: 'tasks', label: 'Production tasks', group: 'Factory' }, ...base];
    return [{ id: 'deliveries', label: 'Parcels', badge: this.dels().filter((d) => d.status !== 'Delivered').length, group: 'Deliveries' }, ...base];
  });
  cur() { const n = this.nav(); return n.some((x) => x.id === this.sec()) ? this.sec() : n[0].id; }
  label() { return this.nav().find((n) => n.id === this.cur())?.label ?? ''; }
  list(g: string) { return this.visits().filter((v) => v.group === g && v.step < 9); }
  done = computed(() => this.visits().filter((v) => v.step >= 9));
  fmt(n: number) { return '৳' + n.toLocaleString('en-IN'); }
  say(t: string) { this.toast.set(t); setTimeout(() => this.toast.set(''), 3200); }
  setStep(id: string, step: number) { this.visits.update((l) => l.map((v) => (v.id === id ? { ...v, step } : v))); }
  act(v: Visit) {
    if (v.step === 5) { this.err.set(''); this.modal.set({ kind: 'form', v }); return; }
    if (v.step === 6) { this.err.set(''); this.code = ''; this.modal.set({ kind: 'otp', v }); return; }
    this.setStep(v.id, v.step + 1); this.say(this.steps[v.step] + ' ✓' + (v.step === 8 ? ' — visit completed' : ''));
  }
  saveForm(v: Visit) {
    const m = this.mf; if (m['Bust'] < m['Under Bust'] + 4) return this.err.set('Bust must be at least 4″ larger than under bust.'); if (m['Hip'] < m['Waist'] + 4) return this.err.set('Hip must be at least 4″ larger than waist.');
    if (Object.values(m).some((x) => !(x > 5 && x < 70))) return this.err.set('One value looks wrong. Check the tape.');
    this.modal.set(null); this.setStep(v.id, 6); this.say('Form saved. Now obtain the customer’s approval.');
  }
  approve(v: Visit) { if (this.code.trim() !== this.otp) return this.err.set('That code does not match.'); this.modal.set(null); this.setStep(v.id, 7); this.say('Customer approved the measurements.'); }
  advTask(id: string) { this.tasks.update((l) => l.map((t) => (t.id === id ? { ...t, status: t.status === 'To do' ? 'In progress' : 'Done' } : t))); }
  advDel(id: string) { this.dels.update((l) => l.map((d) => (d.id === id ? { ...d, status: d.status === 'Packed' ? 'Picked up' : d.status === 'Picked up' ? 'Out for delivery' : 'Delivered' } : d))); }
  toggleIn() { this.checkedIn.update((x) => !x); this.inAt.set(new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })); }
  sendLeave() { this.err.set(''); if (!this.lv.from || !this.lv.to || this.lv.to < this.lv.from || this.lv.reason.trim().length < 3) return this.err.set('Choose valid dates and add a reason.'); this.leaves.update((l) => [...l, { id: Date.now(), ...this.lv }]); this.lv = { from: '', to: '', reason: '' }; this.say('Leave request sent to your manager (demo).'); }
}
