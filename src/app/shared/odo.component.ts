import { ChangeDetectionStrategy, Component, Input, OnChanges, OnDestroy, signal } from '@angular/core';
import { fmtBDT } from '../core/data/catalog';

/** Money value that rolls to its new number (the office "odometer"). */
@Component({
  selector: 'app-odo', standalone: true, changeDetection: ChangeDetectionStrategy.Default,
  template: `{{ text() }}`
})
export class OdoComponent implements OnChanges, OnDestroy {
  @Input() value = 0;
  text = signal('৳0');
  private cur = 0; private raf = 0; private first = true;
  ngOnChanges() {
    cancelAnimationFrame(this.raf);
    const from = this.first ? this.value : this.cur, to = this.value; this.first = false;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || from === to) { this.cur = to; this.text.set(fmtBDT(to)); return; }
    const t0 = performance.now(), dur = 520;
    const step = (t: number) => {
      const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      this.cur = from + (to - from) * e; this.text.set(fmtBDT(this.cur));
      if (k < 1) this.raf = requestAnimationFrame(step); else this.text.set(fmtBDT(to));
    };
    this.raf = requestAnimationFrame(step);
  }
  ngOnDestroy() { cancelAnimationFrame(this.raf); }
}
