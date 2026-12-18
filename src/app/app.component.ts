import { Component, OnInit, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { UiService } from './core/services/ui.service';
import { TopBarComponent } from './shell/top-bar.component';
import { HeaderComponent } from './shell/header.component';
import { FooterComponent } from './shell/footer.component';
import { FloatingComponent } from './shell/floating.component';
import { LoaderComponent } from './shell/loader.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, TopBarComponent, HeaderComponent, FooterComponent, FloatingComponent, LoaderComponent],
  template: `
    <a class="skip-link" href="#app">Skip to content</a>
    <app-loader/>
    <app-top-bar/>
    <app-header/>
    <main id="app" tabindex="-1"><router-outlet/></main>
    <app-footer/>
    <app-floating/>`
})
export class AppComponent implements OnInit {
  private ui = inject(UiService);
  ngOnInit() {
    const root = document.documentElement;
    root.classList.add('js-anim');
    if (this.ui.reduced) root.classList.add('no-anim');
  }
}
