import { ChangeDetectionStrategy, Component, Input } from '@angular/core';

/** Responsive picture: 480w + 900w WebP from assets/img, with the demo-image tag the office design uses. */
@Component({
  selector: 'app-pic',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<span class="imgbox" [class]="cls"><img [src]="src" [attr.srcset]="srcset" [attr.sizes]="sizes" [alt]="alt"
      [attr.width]="w" [attr.height]="h" [attr.loading]="eager ? null : 'lazy'" [attr.fetchpriority]="eager ? 'high' : null" decoding="async"
      [style.object-position]="pos || null">@if (tag) {<span class="demo-tag">{{ tag }}</span>}</span>`,
  host: { style: 'display:contents' }
})
export class PicComponent {
  @Input({ required: true }) name!: string;
  @Input() alt = '';
  @Input() w = 720;
  @Input() h = 960;
  @Input() cls = '';
  @Input() eager = false;
  @Input() tag: string | null = 'Demo image';
  @Input() pos = '';
  @Input() sizes = '(max-width: 640px) 480px, 900px';
  /** images that exist only at one size (cut-outs, logos) */
  @Input() single = false;
  @Input() ext = 'webp';

  get base() { return 'assets/img/' + this.name.replace(/\.(webp|png|jpe?g)$/i, ''); }
  get src() { return `${this.base}.${this.ext}`; }
  get srcset() { return this.single || this.ext !== 'webp' ? null : `${this.base}-480.webp 480w, ${this.base}.webp 900w`; }
}
