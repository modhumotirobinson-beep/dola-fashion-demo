import { AfterViewInit, Directive, ElementRef, HostListener, Input, OnDestroy, inject } from '@angular/core';
import { Router } from '@angular/router';
import { Location } from '@angular/common';
import { UiService } from '../core/services/ui.service';

let io: IntersectionObserver | null = null;
function observer(): IntersectionObserver | null {
  if (io || typeof IntersectionObserver === 'undefined') return io;
  io = new IntersectionObserver((entries) => entries.forEach((en) => {
    if (en.isIntersecting) { (en.target as HTMLElement).classList.add('in'); io!.unobserve(en.target); }
  }), { threshold: 0.08, rootMargin: '0px 0px 10% 0px' });
  return io;
}

/** Scroll reveal for .rv / .rv-clip / .trust-item / .review-card (same classes as the office design). */
@Directive({ selector: '.rv, .rv-clip, .trust-item, .review-card', standalone: true })
export class RevealDirective implements AfterViewInit, OnDestroy {
  private el = inject(ElementRef<HTMLElement>).nativeElement as HTMLElement;
  private ui = inject(UiService);
  private timer: any;
  ngAfterViewInit() {
    const d = this.el.getAttribute('data-d');
    if (d) this.el.style.setProperty('--d', d + 's');
    const o = observer();
    if (!o || this.ui.reduced) { this.el.classList.add('in'); return; }
    o.observe(this.el);
    /* safety: anything near the viewport must end visible */
    this.timer = setTimeout(() => {
      if (!this.el.classList.contains('in') && this.el.getBoundingClientRect().top < innerHeight * 1.3) this.el.classList.add('in');
    }, 2400);
  }
  ngOnDestroy() { io?.unobserve(this.el); clearTimeout(this.timer); }
}

/** Word-by-word headline rise; the .accent word rises letter by letter (office "split" headlines). */
@Directive({ selector: '[data-split]', standalone: true })
export class SplitDirective implements AfterViewInit {
  private el = inject(ElementRef<HTMLElement>).nativeElement as HTMLElement;
  ngAfterViewInit() {
    const h = this.el; if (h.classList.contains('split-done')) return;
    h.classList.add('split-done');
    const walk = (node: Node) => {
      Array.from(node.childNodes).forEach((n) => {
        if (n.nodeType === 1 && (n as HTMLElement).classList?.contains('accent')) {
          const txt = n.textContent ?? ''; n.textContent = '';
          txt.split('').forEach((ch, li) => {
            const o = document.createElement('span'); o.className = 'split-l';
            const inn = document.createElement('span'); inn.textContent = ch === ' ' ? '\u00a0' : ch;
            inn.style.setProperty('--i', String(li)); o.appendChild(inn); n.appendChild(o);
          });
          return;
        }
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          (n.textContent ?? '').split(/(\s+)/).forEach((w) => {
            if (!w.trim()) { frag.appendChild(document.createTextNode(w)); return; }
            const outer = document.createElement('span'); outer.className = 'split-w';
            const inner = document.createElement('span'); inner.textContent = w;
            outer.appendChild(inner); frag.appendChild(outer);
          });
          node.replaceChild(frag, n);
        } else if (n.nodeType === 1 && (n as HTMLElement).tagName !== 'BR') walk(n);
      });
    };
    walk(h);
    h.querySelectorAll<HTMLElement>('.split-w').forEach((w, i) => w.style.setProperty('--i', String(i)));
    h.classList.add('in');
  }
}

/** Link that plays the gold curtain between pages and still renders a real href. Usage: <a [go]="['/shop']" [goQ]="{cat:'Kurti'}">. */
@Directive({ selector: 'a[go]', standalone: true, host: { '[attr.href]': 'href' } })
export class GoDirective {
  private router = inject(Router);
  private loc = inject(Location);
  private ui = inject(UiService);
  @Input({ required: true }) go!: any[] | string;
  @Input() goQ?: Record<string, any>;
  @Input() goFragment?: string;
  get cmds() { return Array.isArray(this.go) ? this.go : [this.go]; }
  get href() {
    const t = this.router.createUrlTree(this.cmds, { queryParams: this.goQ, fragment: this.goFragment });
    return this.loc.prepareExternalUrl(this.router.serializeUrl(t));
  }
  @HostListener('click', ['$event']) onClick(e: MouseEvent) {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) return;
    e.preventDefault();
    this.ui.go(this.cmds, { queryParams: this.goQ, fragment: this.goFragment });
  }
}
