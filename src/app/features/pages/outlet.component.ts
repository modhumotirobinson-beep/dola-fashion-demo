import { Component } from '@angular/core';
import { HeadComponent } from '../../shared/head.component';
import { PicComponent } from '../../shared/pic.component';
import { GoDirective } from '../../shared/directives';
import { CONTACT, OUTLET } from '../../core/data/catalog';

@Component({
  selector: 'app-outlet', standalone: true, imports: [HeadComponent, PicComponent, GoDirective],
  template: `
  <main class="page" data-page="outlet"><div class="wrap">
    <app-head [level]="1" eyebrow="Visit us" lead="Try fabrics in person, get measured free, and see the rack with your own eyes.">Our outlet at <span class="accent">Jamuna Future Park</span></app-head>
    <div class="two-col">
      <div><app-pic name="outlet" alt="Dola Fashion outlet at Jamuna Future Park" cls="arch tall" [w]="1200" [h]="900" /></div>
      <div>
        <p class="demo-note"><span class="demo-tag">Demo</span> Outlet details are samples — the real shop number and floor are added at launch.</p>
        <div class="price-box card">
          <div class="sum-line"><span>Address</span><b>{{ o.place }}</b></div>
          <div class="sum-line"><span>Hours</span><b>{{ o.hours }}</b></div>
          <div class="sum-line"><span>Phone</span><b><a [href]="c.tel">{{ c.phone }}</a></b></div>
          <div class="sum-line"><span>Outlet measurement</span><b>Free</b></div>
        </div>
        <p class="price-note">{{ o.hoursNote }}</p>
        <div class="card-actions"><a class="btn btn-gold" [href]="o.maps" target="_blank" rel="noopener noreferrer">Open in Maps</a><a class="btn btn-ghost" [go]="['/book']">Book outlet measurement</a><a class="btn btn-ghost" [href]="c.wa" target="_blank" rel="noopener noreferrer">WhatsApp us</a></div>
      </div>
    </div>
  </div></main>`
})
export class OutletComponent { o = OUTLET; c = CONTACT; }
