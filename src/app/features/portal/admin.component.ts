import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { BdtPipe } from '../../shared/bdt.pipe';
import { DOLA } from '../../core/data/catalog';
import { RoleService } from '../../core/services/role.service';
import { STAFF, Staff, dateISO } from '../../core/services/booking.service';
import { PortalGateComponent } from './portal-gate.component';
import { NavItem, PortalShellComponent } from './portal-shell.component';
import { BarsComponent, LineComponent } from './charts.component';
import { DAILY, MONTHLY, Mod, PERMS, PROD_STAGES, QC_CHECKS, NAMES, buildModules } from './portal.data';

const OK = ['Delivered', 'Completed', 'Active', 'Approved', 'Paid', 'Published', 'Admin approved', 'Sent', 'OK', 'Premium', 'Customer approved'];
const WARN = ['Pending', 'Low stock', 'Processing', 'Scheduled', 'Draft', 'Submitted', 'Delayed', 'Packed', 'Not checked'];
const BAD = ['Cancelled', 'Out of stock', 'Refunded', 'Hidden', 'Rejected', 'Paused', 'Archived', 'Inactive'];

@Component({
  selector: 'app-admin', standalone: true, imports: [FormsModule, BdtPipe, PortalGateComponent, PortalShellComponent, BarsComponent, LineComponent],
  template: `
  @if (!rs.can('admin')) { <app-portal-gate title="The admin dashboard" portal="admin" /> } @else {
  <app-portal-shell kind="Admin dashboard" [title]="label()" [items]="nav" [active]="sec()" (activeChange)="sec.set($event)">
    <div top class="chip-row"><span class="sim-flag">Demo data · changes stay in this browser</span></div>

    @switch (sec()) {
      @case ('dashboard') {
        <div class="kpis">
          <div class="kpi"><small>Total revenue</small><b>{{ k().revenue | bdt }}</b><em>+12% vs last month (sample)</em></div>
          <div class="kpi"><small>Total orders</small><b>{{ k().orders }}</b></div>
          <div class="kpi"><small>Custom orders</small><b>{{ k().custom }}</b></div>
          <div class="kpi"><small>Ready-made orders</small><b>{{ k().ready }}</b></div>
          <div class="kpi" [class.warn]="k().pendingAppt > 0"><small>Pending appointments</small><b>{{ k().pendingAppt }}</b></div>
          <div class="kpi"><small>Active production</small><b>{{ k().activeProd }}</b></div>
          <div class="kpi"><small>Total customers</small><b>{{ k().customers }}</b></div>
          <div class="kpi" [class.warn]="k().pendingDel > 0"><small>Pending deliveries</small><b>{{ k().pendingDel }}</b></div>
        </div>
        <div class="charts">
          <app-line title="Daily revenue, last 14 days (৳)" [data]="daily" />
          <app-bars title="Monthly revenue (৳)" [data]="monthly" />
          <app-bars title="Sales by category (৳)" [data]="catSales()" />
          <app-bars title="Custom vs ready-made sales (৳)" [data]="split()" />
          <app-bars title="Production status (jobs)" [data]="prodChart()" />
          <app-bars title="Staff performance: visits completed this month" [data]="perf" />
        </div>
        <p class="price-note">All figures are sample data for the prototype. Dashboard cards recalculate from the tables you edit in the other modules.</p>
      }

      @case ('staff') {
        <div class="p-card"><h2>Home visit assignment</h2>
          <p class="price-note">Only <b>verified female</b> staff who cover the customer’s area and are free in that slot can be chosen. The same person cannot be booked twice for one slot.</p>
          <div class="tbl-wrap"><table class="dt"><thead><tr><th>Booking</th><th>Customer</th><th>Area</th><th>Date · slot</th><th>Assigned to</th><th></th></tr></thead><tbody>
            @for (b of homeBookings(); track b.id) { <tr><td>{{ b.id }}</td><td>{{ b.customer }}</td><td>{{ b.area }}</td><td>{{ b.date }} · {{ b.slot }}</td>
              <td>@if (assign()[b.id]; as sid) { <span class="st ok">{{ staffName(sid) }}</span> } @else { <span class="st warn">Unassigned</span> }</td>
              <td><select class="input" style="min-height:38px" [attr.aria-label]="'Assign staff to ' + b.id" (change)="doAssign(b, $any($event.target).value); $any($event.target).value = ''"><option value="">Choose staff…</option>@for (s of free(b); track s.id) { <option [value]="s.id">{{ s.name }}</option> }</select></td></tr> }
          </tbody></table></div></div>
        <div class="p-card"><h2>Measurement staff roster</h2>
          <div class="tbl-wrap"><table class="dt"><thead><tr><th>ID</th><th>Name</th><th>Areas covered</th><th>Verification</th><th></th></tr></thead><tbody>
            @for (s of roster(); track s.id) { <tr><td>{{ s.id }}</td><td>{{ s.name }}</td><td>{{ s.areas.join(', ') }}</td><td>@if (s.verified) { <span class="st ok">Verified</span> } @else { <span class="st bad">Not verified — cannot take home visits</span> }</td>
              <td>@if (!s.verified) { <button type="button" class="btn btn-ghost btn-sm" (click)="verify(s)">Mark verified</button> }</td></tr> }
          </tbody></table></div></div>
      }

      @case ('production') {
        <div class="p-card"><h2>Production board</h2>
          <p class="price-note">Stages follow the brief. A job cannot move to <b>Ready for Delivery</b> until its QC checklist is approved. Moving to <b>Fabric Allocated</b> draws the fabric from Inventory.</p>
          <div class="tbl-wrap"><table class="dt"><thead><tr><th>Job</th><th>Order · design</th><th>Tailor</th><th>Due</th><th class="num">Cost</th><th>Stage</th><th>QC</th><th></th></tr></thead><tbody>
            @for (j of prod(); track j.id) { <tr><td>{{ j.id }}</td><td>{{ j.order }} · {{ j.design }}</td>
              <td><select class="input" style="min-height:36px" [ngModel]="j.tailor" (ngModelChange)="setJob(j.id, 'tailor', $event)" [attr.aria-label]="'Tailor for ' + j.id">@for (t of tailors; track t) { <option>{{ t }}</option> }</select></td>
              <td>{{ j.due }} @if (delayed(j)) { <span class="st bad">Delayed</span> }</td><td class="num">{{ j.cost | bdt }}</td>
              <td><span class="st info">{{ j.stage }}</span></td><td><span class="st" [class]="'st ' + cls(j.qc)">{{ j.qc }}</span></td>
              <td><div class="row-actions"><button type="button" class="btn btn-ghost btn-sm" (click)="qcOpen(j)">QC checklist</button><button type="button" class="btn btn-gold btn-sm" [disabled]="j.stage === 'Ready for Delivery'" (click)="advanceJob(j)">Next stage</button></div></td></tr> }
          </tbody></table></div></div>
      }

      @case ('finance') {
        <div class="kpis">
          <div class="kpi"><small>Revenue (sales booked)</small><b>{{ fin().revenue | bdt }}</b></div>
          <div class="kpi"><small>Collected payments</small><b>{{ fin().collected | bdt }}</b></div>
          <div class="kpi warn"><small>Outstanding balances</small><b>{{ fin().outstanding | bdt }}</b></div>
          <div class="kpi"><small>Refunds approved</small><b>{{ fin().refunds | bdt }}</b></div>
          <div class="kpi"><small>Expenses</small><b>{{ fin().expenses | bdt }}</b></div>
          <div class="kpi"><small>Net profit (collected − refunds − expenses)</small><b>{{ fin().profit | bdt }}</b></div>
        </div>
        <div class="charts"><div class="p-card"><h2>Income by source</h2><table class="dt"><tbody>@for (i of fin().income; track i[0]) { <tr><td>{{ i[0] }}</td><td class="num">{{ i[1] | bdt }}</td></tr> }</tbody></table></div>
          <div class="p-card"><h2>Refund requests</h2><table class="dt"><tbody>@for (r of refunds(); track r.id) { <tr><td>{{ r.id }} · {{ r.order }}</td><td class="num">{{ r.amount | bdt }}</td><td><span class="st" [class]="'st ' + cls(r.status)">{{ r.status }}</span></td><td>@if (r.status === 'Pending') { <button type="button" class="btn btn-ghost btn-sm" (click)="approveRefund(r.id)">Approve</button> }</td></tr> }</tbody></table>
            <p class="price-note">Refund payouts go through the payment gateway in the live system. Nothing is paid out here.</p></div></div>
      }

      @case ('reports') {
        <div class="p-card"><h2>Reports</h2><p class="price-note">CSV files open in Excel. “Print / PDF” opens the print dialog where you can choose Save as PDF.</p>
          <div class="tbl-wrap"><table class="dt"><thead><tr><th>Report</th><th>Source</th><th></th></tr></thead><tbody>
            @for (r of reportList; track r[0]) { <tr><td>{{ r[0] }}</td><td>{{ r[2] }}</td><td><div class="row-actions"><button type="button" class="btn btn-gold btn-sm" (click)="csv(r[1], r[0])">Download CSV</button><button type="button" class="btn btn-ghost btn-sm" (click)="print()">Print / PDF</button></div></td></tr> }
          </tbody></table></div></div>
      }

      @case ('content') {
        <div class="p-card"><h2>Website content</h2>
          <div class="field"><label for="c-ann">Announcement bar</label><input id="c-ann" class="input" [(ngModel)]="content.announce" maxlength="120"></div>
          <div class="field"><label for="c-h">Home hero headline</label><input id="c-h" class="input" [(ngModel)]="content.headline" maxlength="80"></div>
          <div class="field"><label for="c-s">Hero supporting text</label><textarea id="c-s" class="input" rows="3" [(ngModel)]="content.sub" maxlength="220"></textarea></div>
          <div class="field"><label for="c-e">Eid order-by date</label><input id="c-e" class="input" type="date" [(ngModel)]="content.eid"></div>
          <label class="check-line"><input type="checkbox" [(ngModel)]="content.bridal"> Show the Bridal section on Home</label>
          <label class="check-line"><input type="checkbox" [(ngModel)]="content.reels"> Show Reels on Home</label>
          <button type="button" class="btn btn-gold" (click)="say('Saved in this browser only. The live system publishes content from the database.')">Save content (demo)</button></div>
      }

      @case ('roles') {
        <div class="p-card"><h2>Role &amp; permission matrix</h2><p class="price-note">Each role’s access is configurable. The live API enforces these on the server for every request.</p>
          <div class="tbl-wrap"><table class="dt"><thead><tr><th>Module</th>@for (r of roleCols; track r) { <th>{{ r }}</th> }</tr></thead><tbody>
            @for (m of perms; track m) { <tr><td>{{ m }}</td>@for (r of roleCols; track r) { <td style="text-align:center"><input type="checkbox" [checked]="perm(r, m)" [disabled]="r === 'Admin'" (change)="togglePerm(r, m)" [attr.aria-label]="r + ' can access ' + m"></td> }</tr> }
          </tbody></table></div></div>
      }

      @case ('settings') {
        <div class="p-card"><h2>System settings</h2>
          <div class="charts">
            <div class="field"><label for="s1">Home visit fee (৳)</label><input id="s1" class="input" type="number" [(ngModel)]="settings.visit"></div>
            <div class="field"><label for="s2">Booking advance (৳)</label><input id="s2" class="input" type="number" [(ngModel)]="settings.advance"></div>
            <div class="field"><label for="s3">Bridal advance (%)</label><input id="s3" class="input" type="number" [(ngModel)]="settings.bridal"></div>
            <div class="field"><label for="s4">Custom Fit fee (৳)</label><input id="s4" class="input" type="number" [(ngModel)]="settings.fit"></div>
            <div class="field"><label for="s5">Delivery inside Dhaka (৳)</label><input id="s5" class="input" type="number" [(ngModel)]="settings.inside"></div>
            <div class="field"><label for="s6">Delivery outside Dhaka (৳)</label><input id="s6" class="input" type="number" [(ngModel)]="settings.outside"></div>
            <div class="field"><label for="s7">Free delivery from (৳)</label><input id="s7" class="input" type="number" [(ngModel)]="settings.free"></div>
            <div class="field"><label for="s8">Measurement reuse (days)</label><input id="s8" class="input" type="number" [(ngModel)]="settings.reuse"></div>
            <div class="field"><label for="s9">Outlet hours</label><input id="s9" class="input" [(ngModel)]="settings.hours"></div>
          </div>
          <button type="button" class="btn btn-gold" (click)="say('Settings saved in this browser only (demo). The storefront keeps using the built-in values.')">Save settings (demo)</button></div>
      }

      @default {
        @if (mod(); as m) {
          <div class="p-card">
            <div class="tbl-tools"><input class="input" type="search" placeholder="Search {{ m.label.toLowerCase() }}…" [ngModel]="q()" (ngModelChange)="q.set($event)" aria-label="Search">
              @if (statuses().length) { <select class="input" [ngModel]="stFilter()" (ngModelChange)="stFilter.set($event)" aria-label="Filter by status"><option value="">All statuses</option>@for (s of statuses(); track s) { <option>{{ s }}</option> }</select> }
              <span class="price-note">{{ view().length }} of {{ rowsOf(m).length }}</span><span style="flex:1"></span>
              <button type="button" class="btn btn-ghost btn-sm" (click)="csv(m.id, m.label)">Export CSV</button>
              @if (m.fields) { <button type="button" class="btn btn-gold btn-sm" (click)="openAdd(m)">{{ m.addLabel || 'Add' }}</button> }</div>
            @if (m.note) { <p class="price-note">{{ m.note }}</p> }
            <div class="tbl-wrap"><table class="dt"><thead><tr>@for (c of m.cols; track c.key) { <th [class.num]="c.type === 'money' || c.type === 'num'">{{ c.label }}</th> }<th></th></tr></thead><tbody>
              @for (r of view(); track $index) { <tr>
                @for (c of m.cols; track c.key) { <td [class.num]="c.type === 'money' || c.type === 'num'">
                  @switch (c.type) { @case ('money') { {{ r[c.key] | bdt }} } @case ('status') { <span [class]="'st ' + cls(r[c.key])">{{ r[c.key] }}</span> } @default { {{ r[c.key] }} } }</td> }
                <td><div class="row-actions">
                  @if (nextOf(m, r); as nx) { <button type="button" class="btn btn-gold btn-sm" (click)="advance(m, r, nx)">→ {{ nx }}</button> }
                  @if (m.id === 'inventory') { <button type="button" class="btn btn-ghost btn-sm" (click)="stockOpen(r, 'in')">Stock in</button><button type="button" class="btn btn-ghost btn-sm" (click)="stockOpen(r, 'out')">Stock out</button> }
                  @if (m.id === 'reviews' && r.status !== 'Hidden') { <button type="button" class="btn btn-ghost btn-sm" (click)="setStatus(m, r, 'Hidden')">Hide</button> }
                  <button type="button" class="btn btn-ghost btn-sm" (click)="remove(m, r)">Delete</button></div></td></tr> }
              @if (!view().length) { <tr><td [attr.colspan]="m.cols.length + 1">Nothing matches. Clear the search or filter.</td></tr> }
            </tbody></table></div>
          </div>
        }
      }
    }
  </app-portal-shell>

  @if (modal(); as md) {
    <div class="modal-scrim" (click)="modal.set(null)"><div class="modal" role="dialog" aria-modal="true" (click)="$event.stopPropagation()">
      @switch (md.kind) {
        @case ('add') { <h2>{{ md.mod.addLabel }}</h2>
          @for (f of md.mod.fields; track f.key) { <div class="field"><label [for]="'f-' + f.key">{{ f.label }}</label>
            @if (f.type === 'select') { <select [id]="'f-' + f.key" class="input" [(ngModel)]="form[f.key]">@for (o of f.options; track o) { <option>{{ o }}</option> }</select> } @else { <input [id]="'f-' + f.key" class="input" [type]="f.type === 'number' ? 'number' : 'text'" [(ngModel)]="form[f.key]" maxlength="80"> }</div> }
          @if (formErr()) { <small class="field-err" role="alert">{{ formErr() }}</small> }
          <div class="card-actions"><button type="button" class="btn btn-gold" (click)="saveAdd(md.mod)">Save</button><button type="button" class="btn btn-ghost" (click)="modal.set(null)">Cancel</button></div> }
        @case ('stock') { <h2>Stock {{ md.dir === 'in' ? 'in' : 'out' }} — {{ md.row.name }}</h2><p>Current stock: {{ md.row.stock }} {{ md.row.unit }}</p>
          <div class="field"><label for="st-q">Quantity</label><input id="st-q" class="input" type="number" min="1" [(ngModel)]="qty"></div>
          @if (md.dir === 'out') { <div class="field"><label for="st-r">Reason</label><select id="st-r" class="input" [(ngModel)]="reason"><option>Production use</option><option>Wastage</option><option>Adjustment</option></select></div> }
          @if (formErr()) { <small class="field-err" role="alert">{{ formErr() }}</small> }
          <div class="card-actions"><button type="button" class="btn btn-gold" (click)="saveStock(md)">Save movement</button><button type="button" class="btn btn-ghost" (click)="modal.set(null)">Cancel</button></div> }
        @case ('qc') { <h2>QC checklist — {{ md.job.id }}</h2><p class="price-note">{{ md.job.order }} · {{ md.job.design }}</p>
          @for (c of qcChecks; track c) { <label class="check-line"><input type="checkbox" [checked]="qcTicks()[c]" (change)="tickQc(c)"> {{ c }}</label> }
          <div class="card-actions"><button type="button" class="btn btn-gold" (click)="saveQc(md.job, true)">Approve QC</button><button type="button" class="btn btn-ghost" (click)="saveQc(md.job, false)">Reject QC</button><button type="button" class="btn btn-ghost" (click)="modal.set(null)">Close</button></div> }
        @case ('confirm') { <h2>Delete this row?</h2><p>This removes it from the demo table. It cannot be undone, but a page reload restores the sample data.</p>
          <div class="card-actions"><button type="button" class="btn btn-gold" (click)="confirmDelete(md)">Delete</button><button type="button" class="btn btn-ghost" (click)="modal.set(null)">Cancel</button></div> }
      }
    </div></div>
  }
  @if (toast()) { <div class="toast-demo" role="status">{{ toast() }}</div> }
  }`
})
export class AdminComponent {
  rs = inject(RoleService); nav: NavItem[] = [];
  perms = PERMS; qcChecks = QC_CHECKS; tailors = ['Anwar (tailor)', 'Hasina (tailor)', 'Kabir (tailor)', 'Salma (tailor)'];
  roleCols = ['Manager', 'Sales', 'Tailor', 'Delivery', 'Rider', 'Customer'];
  daily = DAILY; monthly = MONTHLY;
  perf = [{ label: 'Rima', value: 24 }, { label: 'Sabina', value: 19 }, { label: 'Nasrin', value: 22 }, { label: 'Mitu', value: 7, color: '#b98787' }];
  reportList = [['Daily sales', 'orders', 'Orders'], ['Product profit (sample)', 'products', 'Products'], ['Custom order profit (sample)', 'orders', 'Orders'], ['Production cost (sample)', 'production', 'Production'], ['Expense report', 'expenses', 'Expenses'], ['Outstanding payments', 'orders', 'Orders (balance)'], ['Outlet vs online sales', 'orders', 'Orders (channel)'], ['Inventory valuation', 'inventory', 'Inventory']];
  data = signal<Record<string, any[]>>({}); sec = signal('dashboard'); q = signal(''); stFilter = signal('');
  modal = signal<any>(null); toast = signal(''); form: Record<string, any> = {}; formErr = signal(''); qty = 10; reason = 'Production use';
  qcTicks = signal<Record<string, boolean>>({});
  assign = signal<Record<string, string>>({ 'DF-BK-10031': 'ST-01', 'DF-BK-10032': 'ST-03' });
  roster = signal<Staff[]>(STAFF.map((s) => ({ ...s })));
  refunds = signal([{ id: 'RF-1', order: 'DF-26104', amount: 1200, status: 'Pending' }, { id: 'RF-2', order: 'DF-26106', amount: 3200, status: 'Approved' }]);
  prod = signal<any[]>([
    { id: 'PR-301', order: 'DF-26101', design: 'D-101', tailor: this.tailors[0], due: dateISO(5), cost: 2100, stage: 'Stitching', qc: 'Not checked', mat: 'FAB-03', yards: 3 },
    { id: 'PR-302', order: 'DF-26105', design: 'D-104', tailor: this.tailors[1], due: dateISO(2), cost: 1800, stage: 'Quality Check', qc: 'Not checked', mat: 'FAB-01', yards: 4 },
    { id: 'PR-303', order: 'DF-26107', design: 'D-110', tailor: this.tailors[2], due: dateISO(-1), cost: 3600, stage: 'Cutting', qc: 'Not checked', mat: 'FAB-04', yards: 5 },
    { id: 'PR-304', order: 'DF-26109', design: 'D-102', tailor: this.tailors[3], due: dateISO(9), cost: 1500, stage: 'New Order', qc: 'Not checked', mat: 'FAB-02', yards: 3 }]);
  perm = (r: string, m: string) => { const v = this.matrix()[r + '|' + m]; return v === undefined ? this.defaultPerm(r, m) : v; };
  matrix = signal<Record<string, boolean>>({});
  content = { announce: 'Home measurement by female staff · Outlet open 11:00 AM – 8:00 PM', headline: 'Your Perfect Fit, Designed Around You.', sub: 'Discover personalized fashion with professional home measurement and beautifully crafted outfits designed exclusively for you.', eid: '2027-03-05', bridal: true, reels: true };
  settings = { visit: DOLA.homeVisitFee, advance: DOLA.bookingAdvance, bridal: DOLA.bridalAdvancePct, fit: DOLA.customFitFee, inside: 80, outside: 150, free: 5000, reuse: DOLA.MEASURE.reuseDays, hours: 'Daily 11:00 AM – 8:00 PM' };

  constructor() {
    const mods = buildModules(); this.data.set(Object.fromEntries(mods.map((m) => [m.id, m.rows]))); this.mods = mods;
    const order = ['dashboard', 'customers', 'staff', 'bookings', 'measurements', 'production', 'products', 'categories', 'designs', 'orders', 'delivery', 'inventory', 'suppliers', 'finance', 'expenses', 'marketing', 'reviews', 'reports', 'content', 'roles', 'settings'];
    const labels: Record<string, string> = { dashboard: 'Dashboard', staff: 'Staff assignment', production: 'Production', finance: 'Finance', reports: 'Reports & analytics', content: 'Website content', roles: 'Roles & permissions', settings: 'System settings' };
    const groups: Record<string, string> = { dashboard: 'Overview', customers: 'People', staff: 'People', bookings: 'Operations', measurements: 'Operations', production: 'Operations', products: 'Catalogue', categories: 'Catalogue', designs: 'Catalogue', orders: 'Sales', delivery: 'Sales', inventory: 'Stock', suppliers: 'Stock', finance: 'Finance', expenses: 'Finance', marketing: 'Growth', reviews: 'Growth', reports: 'Growth', content: 'Admin', roles: 'Admin', settings: 'Admin' };
    this.nav = order.map((id) => ({ id, label: labels[id] ?? mods.find((m) => m.id === id)!.label, group: groups[id] }));
  }
  mods: Mod[] = [];
  label() { return this.nav.find((n) => n.id === this.sec())?.label ?? ''; }
  mod = computed(() => this.mods.find((m) => m.id === this.sec()) ?? null);
  rowsOf(m: Mod): any[] {
    const rows = this.data()[m.id] ?? [];
    if (m.id === 'inventory') return rows.map((r) => ({ ...r, value: r.stock * r.unitCost, alert: r.stock <= 0 ? 'Out of stock' : r.stock < r.min ? 'Low stock' : 'OK' }));
    return rows;
  }
  statuses = computed(() => { const m = this.mod(); if (!m) return []; const key = m.id === 'inventory' ? 'alert' : 'status'; return [...new Set(this.rowsOf(m).map((r) => r[key]).filter(Boolean))] as string[]; });
  view = computed(() => {
    const m = this.mod(); if (!m) return []; const q = this.q().trim().toLowerCase(); const f = this.stFilter(); const key = m.id === 'inventory' ? 'alert' : 'status';
    return this.rowsOf(m).filter((r) => (!f || r[key] === f) && (!q || Object.values(r).join(' ').toLowerCase().includes(q)));
  });
  cls(v: string) { return OK.includes(v) ? 'ok' : WARN.includes(v) ? 'warn' : BAD.includes(v) ? 'bad' : 'info'; }
  say(t: string) { this.toast.set(t); setTimeout(() => this.toast.set(''), 3800); }

  /* ----- status flow ----- */
  nextOf(m: Mod, r: any): string | null {
    const flow = m.flowBy ? m.flowBy(r) : m.flow; if (!flow) return null; const i = flow.indexOf(r.status); return i >= 0 && i < flow.length - 1 ? flow[i + 1] : null;
  }
  advance(m: Mod, r: any, next: string) {
    if (m.id === 'orders' && r.type === 'Custom' && ['Delivery', 'Delivered'].includes(next)) {
      const job = this.prod().find((j) => j.order === r.id); if (!job || job.qc !== 'Approved') { this.say(`Blocked: ${r.id} needs QC approved in Production before it can move to ${next}.`); return; }
    }
    if (m.id === 'bookings' && next === 'Visit started' && r.service === 'Home' && !this.assign()[r.id]) { this.say('Assign a verified female staff member in Staff assignment first.'); return; }
    this.setStatus(m, r, next);
  }
  setStatus(m: Mod, r: any, s: string) { this.data.update((d) => ({ ...d, [m.id]: d[m.id].map((x) => (x === r || (x.id && x.id === r.id && x.name === r.name) ? { ...x, status: s } : x)) })); this.say(`${r.id ?? r.name} → ${s}`); }

  /* ----- add / delete / stock ----- */
  openAdd(m: Mod) { this.form = {}; this.formErr.set(''); for (const f of m.fields!) this.form[f.key] = f.type === 'select' ? f.options![0] : f.type === 'number' ? 0 : ''; this.modal.set({ kind: 'add', mod: m }); }
  saveAdd(m: Mod) {
    const req = m.fields![0]; if (!String(this.form[req.key]).trim()) { this.formErr.set(`${req.label} is required.`); return; }
    for (const f of m.fields!) if (f.type === 'number' && +this.form[f.key] < 0) { this.formErr.set(`${f.label} cannot be negative.`); return; }
    const pre: Record<string, string> = { customers: 'C-', bookings: 'DF-BK-', products: 'SKU-', designs: 'D-', suppliers: 'SUP-', expenses: 'E-', marketing: 'MK-', inventory: 'MAT-' };
    const row: any = { ...this.form, id: (pre[m.id] ?? 'N-') + (2000 + Math.floor(Math.random() * 7000)) };
    if (m.cols.some((c) => c.key === 'status')) row.status = m.flow ? m.flow[0] : 'Active'; if (m.id === 'inventory') { row.unit = 'pc'; row.unitCost = 50; }
    if (m.id === 'customers') { row.orders = 0; row.spent = 0; row.segment = 'New'; row.phone = String(this.form['phone'] || '').replace(/\d(?=\d{2})/g, '•'); } if (m.id === 'bookings') row.status = 'Pending';
    this.data.update((d) => ({ ...d, [m.id]: [row, ...d[m.id]] })); this.modal.set(null); this.say('Added (demo — kept in this browser only).');
  }
  remove(m: Mod, r: any) { this.modal.set({ kind: 'confirm', mod: m, row: r }); }
  confirmDelete(md: any) { this.data.update((d) => ({ ...d, [md.mod.id]: d[md.mod.id].filter((x: any) => x !== md.row) })); this.modal.set(null); this.say('Deleted from the demo table.'); }
  stockOpen(r: any, dir: 'in' | 'out') { this.qty = 10; this.reason = 'Production use'; this.formErr.set(''); this.modal.set({ kind: 'stock', row: r, dir }); }
  saveStock(md: any) {
    const n = Math.floor(+this.qty); if (!(n > 0)) { this.formErr.set('Enter a quantity above zero.'); return; }
    if (md.dir === 'out' && n > md.row.stock) { this.formErr.set(`Only ${md.row.stock} ${md.row.unit} in stock.`); return; }
    this.changeStock(md.row.id, md.dir === 'in' ? n : -n); this.modal.set(null); this.say(`${md.dir === 'in' ? 'Stocked in' : 'Stocked out'} ${n} ${md.row.unit} of ${md.row.name}${md.dir === 'out' ? ' (' + this.reason + ')' : ''}.`);
  }
  changeStock(id: string, delta: number) { this.data.update((d) => ({ ...d, inventory: d['inventory'].map((x: any) => (x.id === id ? { ...x, stock: Math.max(0, x.stock + delta) } : x)) })); }

  /* ----- production ----- */
  delayed(j: any) { return j.due < dateISO(0) && j.stage !== 'Ready for Delivery'; }
  setJob(id: string, k: string, v: any) { this.prod.update((l) => l.map((j) => (j.id === id ? { ...j, [k]: v } : j))); }
  qcOpen(j: any) { this.qcTicks.set(j.qc === 'Approved' ? Object.fromEntries(QC_CHECKS.map((c) => [c, true])) : {}); this.modal.set({ kind: 'qc', job: j }); }
  tickQc(c: string) { this.qcTicks.update((t) => ({ ...t, [c]: !t[c] })); }
  saveQc(j: any, ok: boolean) {
    if (ok && !QC_CHECKS.every((c) => this.qcTicks()[c])) { this.say('Tick all 7 QC checks before approving.'); return; }
    this.setJob(j.id, 'qc', ok ? 'Approved' : 'Rejected'); this.modal.set(null); this.say(`QC ${ok ? 'approved' : 'rejected'} for ${j.id}.`);
  }
  advanceJob(j: any) {
    const i = PROD_STAGES.indexOf(j.stage); const next = PROD_STAGES[i + 1]; if (!next) return;
    if (next === 'Ready for Delivery' && j.qc !== 'Approved') { this.say('Blocked: QC must be approved before Ready for Delivery.'); return; }
    if (next === 'Fabric Allocated') {
      const mat = (this.data()['inventory'] ?? []).find((x: any) => x.id === j.mat);
      if (mat && mat.stock < j.yards) { this.say(`Blocked: only ${mat.stock} yd of ${mat.name} in stock, ${j.yards} needed. Stock in first.`); return; }
      this.changeStock(j.mat, -j.yards); this.say(`Allocated ${j.yards} yd of ${mat?.name} from Inventory.`);
    } else this.say(`${j.id} → ${next}`);
    this.setJob(j.id, 'stage', next);
  }

  /* ----- staff assignment ----- */
  homeBookings = computed(() => (this.data()['bookings'] ?? []).filter((b) => b.service === 'Home'));
  staffName(id: string) { return this.roster().find((s) => s.id === id)?.name ?? id; }
  free(b: any): Staff[] {
    const taken = new Set(Object.entries(this.assign()).filter(([bid]) => { const o = this.homeBookings().find((x) => x.id === bid); return o && o.id !== b.id && o.date === b.date && o.slot === b.slot; }).map(([, sid]) => sid));
    return this.roster().filter((s) => s.verified && s.female && s.areas.includes(b.area) && !taken.has(s.id));
  }
  doAssign(b: any, sid: string) {
    if (!sid) return; const s = this.roster().find((x) => x.id === sid)!;
    if (!s.verified || !this.free(b).some((x) => x.id === sid)) { this.say('That staff member is not available for this slot.'); return; }
    this.assign.update((a) => ({ ...a, [b.id]: sid })); this.say(`${s.name} assigned to ${b.id}. A notification would be sent to her staff app.`);
  }
  verify(s: Staff) { this.roster.update((l) => l.map((x) => (x.id === s.id ? { ...x, verified: true } : x))); this.say(`${s.name} marked verified after in-person ID check (demo).`); }

  /* ----- dashboard & finance ----- */
  k = computed(() => {
    const o = this.data()['orders'] ?? [];
    return { revenue: o.reduce((a, r) => a + r.total, 0), orders: o.length, custom: o.filter((r) => r.type === 'Custom').length, ready: o.filter((r) => r.type !== 'Custom').length,
      pendingAppt: (this.data()['bookings'] ?? []).filter((b) => b.status === 'Pending').length, activeProd: this.prod().filter((j) => j.stage !== 'Ready for Delivery').length,
      customers: (this.data()['customers'] ?? []).length, pendingDel: (this.data()['delivery'] ?? []).filter((d) => d.status !== 'Delivered').length };
  });
  catSales = computed(() => [{ label: 'Three Piece', value: 312000 }, { label: 'Kurti', value: 148000 }, { label: 'Dresses', value: 96000 }, { label: 'Custom', value: 264000, color: '#252525' }, { label: 'Access.', value: 21000, color: '#b98787' }]);
  split = computed(() => { const o = this.data()['orders'] ?? []; return [{ label: 'Custom', value: o.filter((r) => r.type === 'Custom').reduce((a, r) => a + r.total, 0), color: '#252525' }, { label: 'Ready-made', value: o.filter((r) => r.type !== 'Custom').reduce((a, r) => a + r.total, 0) }]; });
  prodChart = computed(() => { const g: Record<string, number> = { 'New/Design': 0, Cutting: 0, Stitching: 0, 'QC/Pack': 0, Ready: 0 }; for (const j of this.prod()) { const s = j.stage; const k = ['New Order', 'Design Approved', 'Measurement Verified', 'Fabric Allocated'].includes(s) ? 'New/Design' : s === 'Cutting' ? 'Cutting' : ['Stitching', 'Finishing'].includes(s) ? 'Stitching' : s === 'Ready for Delivery' ? 'Ready' : 'QC/Pack'; g[k]++; } return Object.entries(g).map(([label, value]) => ({ label, value })); });
  fin = computed(() => {
    const o = this.data()['orders'] ?? []; const ex = (this.data()['expenses'] ?? []).reduce((a, r) => a + (+r.amount || 0), 0);
    const revenue = o.reduce((a, r) => a + r.total, 0), collected = o.reduce((a, r) => a + r.paid, 0), refunds = this.refunds().filter((r) => r.status === 'Approved').reduce((a, r) => a + r.amount, 0);
    const home = (this.data()['bookings'] ?? []).filter((b) => b.service === 'Home').length;
    return { revenue, collected, outstanding: o.reduce((a, r) => a + r.balance, 0), refunds, expenses: ex, profit: collected - refunds - ex,
      income: [['Ready-made sales', o.filter((r) => r.type !== 'Custom').reduce((a, r) => a + r.total, 0)], ['Custom dress sales', o.filter((r) => r.type === 'Custom').reduce((a, r) => a + r.total, 0)], ['Measurement charges', home * 200], ['Delivery charges', o.length * 80], ['Other income', 0]] };
  });
  approveRefund(id: string) { this.refunds.update((l) => l.map((r) => (r.id === id ? { ...r, status: 'Approved' } : r))); this.say('Refund approved (demo — nothing was paid out).'); }

  /* ----- roles ----- */
  defaultPerm(r: string, m: string) {
    const map: Record<string, string[]> = { Manager: PERMS.filter((p) => !['Roles & permissions', 'Settings'].includes(p)), Sales: ['Customers', 'Bookings', 'Orders', 'Products'], Tailor: ['Measurements', 'Production'], Delivery: ['Delivery', 'Orders'], Rider: ['Delivery'], Customer: [] };
    return (map[r] ?? []).includes(m);
  }
  togglePerm(r: string, m: string) { this.matrix.update((x) => ({ ...x, [r + '|' + m]: !this.perm(r, m) })); this.say('Permission updated (demo). The live API enforces it on the server.'); }

  /* ----- export ----- */
  csv(id: string, name: string) {
    const m = this.mods.find((x) => x.id === id); const rows = id === 'production' ? this.prod() : m ? this.rowsOf(m) : []; if (!rows.length) { this.say('Nothing to export.'); return; }
    const keys = Object.keys(rows[0]); const esc = (v: any) => '"' + String(v ?? '').replace(/"/g, '""') + '"';
    const text = '\uFEFF' + [keys.join(','), ...rows.map((r) => keys.map((k) => esc(r[k])).join(','))].join('\r\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'text/csv;charset=utf-8' })); a.download = `dola-${id}.csv`; a.click(); URL.revokeObjectURL(a.href); this.say(`Downloaded ${name} (CSV, opens in Excel).`);
  }
  print() { window.print(); }
}
