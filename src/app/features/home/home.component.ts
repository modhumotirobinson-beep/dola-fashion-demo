import { Component, OnInit, inject } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { ActivatedRoute } from '@angular/router';
import { HeroComponent } from './hero.component';
import { StoryComponent } from './story.component';
import { MoodsComponent } from './moods.component';
import { LookComponent } from './look.component';
import { FabricComponent } from './fabric.component';
import { RackComponent } from './rack.component';
import { MuseComponent } from './muse.component';
import { ReelsComponent } from './reels.component';
import { BridalComponent } from './bridal.component';
import { BuilderComponent } from './builder.component';
import { TrustComponent } from './trust.component';

@Component({
  selector: 'app-home', standalone: true,
  imports: [HeroComponent, StoryComponent, MoodsComponent, LookComponent, FabricComponent, RackComponent, MuseComponent, ReelsComponent, BridalComponent, BuilderComponent, TrustComponent],
  template: `<app-hero /><app-story /><app-moods /><app-look /><app-fabric /><app-rack /><app-muse /><app-reels /><app-bridal /><app-builder /><app-trust />`
})
export class HomeComponent implements OnInit {
  private title = inject(Title);
  ngOnInit() { this.title.setTitle('Dola Fashion — Your Perfect Fit, Designed Around You (demo)'); }
}
export default HomeComponent;
