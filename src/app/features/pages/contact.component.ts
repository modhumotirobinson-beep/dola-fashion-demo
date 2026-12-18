import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HeadComponent } from '../../shared/head.component';
import { SocialIconComponent } from '../../shell/social-icon.component';
import { CONTACT, OUTLET } from '../../core/data/catalog';

@Component({
  selector: 'app-contact', standalone: true, imports: [HeadComponent, FormsModule, SocialIconComponent],
  template: `
  <main class="page" data-page="contact"><div class="wrap">
    <app-head [level]="1" eyebrow="Contact" lead="Call, message on WhatsApp, or send a note. We reply within one working day.">We would love to <span class="accent">hear from you</span></app-head>
    <div class="two-col">
      <div class="price-box card">
        <div class="sum-line"><span>Phone / WhatsApp</span><b><a [href]="c.tel">{{ c.phone }}</a></b></div>
        <div class="sum-line"><span>Email</span><b>{{ c.email }}</b></div>
        <div class="sum-line"><span>Outlet</span><b>{{ o.place }}</b></div>
        <div class="sum-line"><span>Hours</span><b>{{ o.hours }}</b></div>
        <div class="foot-social contact-social">
          <a [href]="c.facebook" target="_blank" rel="noopener noreferrer" aria-label="Dola Fashion on Facebook"><app-social-icon id="facebook" /></a>
          <a [href]="c.instagram" target="_blank" rel="noopener noreferrer" aria-label="Dola Fashion on Instagram"><app-social-icon id="instagram" /></a>
          <a [href]="c.tiktok" target="_blank" rel="noopener noreferrer" aria-label="Dola Fashion on TikTok"><app-social-icon id="tiktok" /></a>
          <a [href]="c.wa" target="_blank" rel="noopener noreferrer" aria-label="Dola Fashion on WhatsApp"><app-social-icon id="whatsapp" /></a>
        </div>
        <p class="price-note">{{ c.note }}</p>
      </div>
      <form class="card form-card" (ngSubmit)="send()" novalidate>
        <h3>Send a message</h3>
        <div class="field"><label for="c-name">Your name *</label><input id="c-name" class="input" name="name" [(ngModel)]="name" maxlength="60" autocomplete="name">@if (err().name) { <small class="field-err" role="alert">{{ err().name }}</small> }</div>
        <div class="field"><label for="c-phone">Mobile number *</label><input id="c-phone" class="input" name="phone" [(ngModel)]="phone" maxlength="14" inputmode="tel" autocomplete="tel" placeholder="01XXXXXXXXX">@if (err().phone) { <small class="field-err" role="alert">{{ err().phone }}</small> }</div>
        <div class="field"><label for="c-msg">Message *</label><textarea id="c-msg" class="input" name="msg" rows="4" maxlength="500" [(ngModel)]="msg"></textarea>@if (err().msg) { <small class="field-err" role="alert">{{ err().msg }}</small> }</div>
        <button class="btn btn-gold" type="submit">Send message</button>
        @if (sent()) { <p class="note-box" role="status">Thanks {{ name }} — this is a demo, so the message was not sent anywhere. Use WhatsApp for a real reply once the live number is added.</p> }
      </form>
    </div>
  </div></main>`
})
export class ContactComponent {
  c = CONTACT; o = OUTLET; name = ''; phone = ''; msg = ''; sent = signal(false); err = signal<any>({});
  send() {
    const e: Record<string, string> = {};
    if (this.name.trim().length < 2) e['name'] = 'Enter your name.';
    if (!/^(\+?880|0)1[3-9]\d{8}$/.test(this.phone.replace(/[\s-]/g, ''))) e['phone'] = 'Enter a valid Bangladesh mobile number, like 01712345678.';
    if (this.msg.trim().length < 5) e['msg'] = 'Write a short message.';
    this.err.set(e); this.sent.set(!Object.keys(e).length);
  }
}
