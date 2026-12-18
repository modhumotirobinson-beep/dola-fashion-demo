import { Component } from '@angular/core';
import { GoDirective } from '../../shared/directives';

@Component({
  selector: 'app-not-found', standalone: true, imports: [GoDirective],
  template: `<main class="page"><div class="wrap center"><span class="eyebrow center">404</span><h1 class="h-display h-1">This page has <span class="accent">moved</span>.</h1>
    <p class="lead">Let us take you somewhere useful.</p><p><a class="btn btn-gold" [go]="['/']">Home</a> <a class="btn btn-ghost" [go]="['/shop']">Shop</a> <a class="btn btn-ghost" [go]="['/book']">Book a measurement</a></p></div></main>`
})
export class NotFoundComponent {}
