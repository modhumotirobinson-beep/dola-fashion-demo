import { Injectable, computed, signal } from '@angular/core';

/** State shared between Home sections: the chosen fabric (fabric fan ↔ builder) and the demo Eid order-book clock. */
@Injectable({ providedIn: 'root' })
export class HomeState {
  readonly fabricId = signal('jamdani');
  readonly now = signal(Date.now());
  private target = (() => {
    const n = new Date(); let t = new Date(n.getFullYear(), 2, 20, 23, 59, 59); /* 20 Mar demo deadline, rolls yearly */
    if (t <= n) t = new Date(n.getFullYear() + 1, 2, 20, 23, 59, 59); return t.getTime();
  })();
  private start = this.target - 60 * 864e5;
  readonly diff = computed(() => Math.max(0, this.target - this.now()));
  readonly days = computed(() => Math.floor(this.diff() / 864e5));
  readonly parts = computed(() => {
    const d = this.diff();
    return [['Days', Math.floor(d / 864e5)], ['Hours', Math.floor(d / 36e5) % 24], ['Minutes', Math.floor(d / 6e4) % 60], ['Seconds', Math.floor(d / 1e3) % 60]] as [string, number][];
  });
  readonly progress = computed(() => Math.min(1, Math.max(0, (this.now() - this.start) / (this.target - this.start))));
  readonly daysLeft = computed(() => Math.ceil(this.diff() / 864e5));
  constructor() { setInterval(() => this.now.set(Date.now()), 1000); }
}
