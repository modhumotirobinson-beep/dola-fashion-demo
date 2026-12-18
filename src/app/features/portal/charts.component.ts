import { Component, Input } from '@angular/core';

/** Small dependency-free SVG charts. Bars and lines use ink, gold and rose from the brand palette and have text labels, so colour is never the only cue. */
@Component({
  selector: 'app-bars', standalone: true,
  template: `
  <figure class="chart"><figcaption>{{ title }}</figcaption>
    <svg [attr.viewBox]="'0 0 ' + W + ' ' + H" role="img" [attr.aria-label]="title + '. ' + summary()">
      @for (g of grid(); track g) { <line [attr.x1]="30" [attr.x2]="W - 6" [attr.y1]="y(g)" [attr.y2]="y(g)" class="gl"/><text [attr.x]="26" [attr.y]="y(g) + 3" class="gt" text-anchor="end">{{ short(g) }}</text> }
      @for (d of data; track d.label; let i = $index) {
        <g><title>{{ d.label }}: {{ d.value }}</title><rect [attr.x]="bx(i)" [attr.y]="y(d.value)" [attr.width]="bw()" [attr.height]="H - 22 - y(d.value)" [attr.fill]="d.color || '#b69560'" rx="3"/>
        <text [attr.x]="bx(i) + bw() / 2" [attr.y]="H - 8" class="gt" text-anchor="middle">{{ d.label }}</text></g>
      }
    </svg></figure>`
})
export class BarsComponent {
  @Input() title = ''; @Input() data: { label: string; value: number; color?: string }[] = [];
  W = 420; H = 190;
  max() { return Math.max(1, ...this.data.map((d) => d.value)); }
  grid() { const m = this.max(); return [0, m / 2, m].map((v) => Math.round(v)); }
  y(v: number) { return 8 + (1 - v / this.max()) * (this.H - 30); }
  bw() { return Math.min(40, (this.W - 44) / Math.max(1, this.data.length) - 8); }
  bx(i: number) { const step = (this.W - 44) / Math.max(1, this.data.length); return 34 + i * step + (step - this.bw()) / 2; }
  short(n: number) { return n >= 100000 ? (n / 100000).toFixed(1) + 'L' : n >= 1000 ? Math.round(n / 1000) + 'k' : String(n); }
  summary() { return this.data.map((d) => `${d.label} ${d.value}`).join(', '); }
}

@Component({
  selector: 'app-line', standalone: true,
  template: `
  <figure class="chart"><figcaption>{{ title }}</figcaption>
    <svg [attr.viewBox]="'0 0 ' + W + ' ' + H" role="img" [attr.aria-label]="title + '. ' + summary()">
      @for (g of grid(); track g) { <line [attr.x1]="34" [attr.x2]="W - 8" [attr.y1]="y(g)" [attr.y2]="y(g)" class="gl"/><text [attr.x]="30" [attr.y]="y(g) + 3" class="gt" text-anchor="end">{{ short(g) }}</text> }
      <polyline [attr.points]="pts()" fill="none" stroke="#252525" stroke-width="2"/>
      @for (d of data; track d.label; let i = $index) { <circle [attr.cx]="x(i)" [attr.cy]="y(d.value)" r="4" fill="#b69560" stroke="#fff" stroke-width="2"><title>{{ d.label }}: {{ d.value }}</title></circle>
        <text [attr.x]="x(i)" [attr.y]="H - 6" class="gt" text-anchor="middle">{{ d.label }}</text> }
    </svg></figure>`
})
export class LineComponent {
  @Input() title = ''; @Input() data: { label: string; value: number }[] = [];
  W = 420; H = 190;
  max() { return Math.max(1, ...this.data.map((d) => d.value)); }
  grid() { const m = this.max(); return [0, m / 2, m].map((v) => Math.round(v)); }
  y(v: number) { return 10 + (1 - v / this.max()) * (this.H - 34); }
  x(i: number) { return 42 + (i * (this.W - 60)) / Math.max(1, this.data.length - 1); }
  pts() { return this.data.map((d, i) => `${this.x(i)},${this.y(d.value)}`).join(' '); }
  short(n: number) { return n >= 100000 ? (n / 100000).toFixed(1) + 'L' : n >= 1000 ? Math.round(n / 1000) + 'k' : String(n); }
  summary() { return this.data.map((d) => `${d.label} ${d.value}`).join(', '); }
}
