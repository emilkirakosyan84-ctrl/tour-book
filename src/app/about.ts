import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { images, promoCopy, Testimonials, TravelHero } from './travel-ui';

@Component({
  imports: [RouterLink, TravelHero, Testimonials],
  template: `
    <app-travel-hero theme="about-hero" kicker="Read" heading="About Us" />
    <section class="wrap split about-intro">
      <div class="split-copy">
        <p class="eyebrow">Promotion</p><h2>We Provide You Best Europe Sightseeing Tours</h2>
        <p>{{ copy }}</p><a class="button" routerLink="/packages">View Packages</a>
      </div>
      <div class="about-lake"><img [src]="images + 'aboutLake.png'" alt="Boats on a turquoise lake in the Alps" loading="lazy"></div>
    </section>

    <section class="wanderlust">
      <h2>Wanderlust</h2><a [routerLink]="[]" fragment="international" aria-label="Explore our international packages">▶</a>
    </section>

    <section class="wrap split section-pad about-trends">
      <img class="trend-photo" [src]="images + 'trend.png'" alt="Postcards from our tours" loading="lazy">
      <div class="split-copy">
        <p class="eyebrow">Trend</p><h2>Our Popular Tour Plans</h2><p>{{ copy }}</p>
        <div class="stats">
          @for (stat of stats; track stat.label) {
            <div><span class="meter" [style.--progress]="stat.percent + '%'" [style.--meter]="stat.color"><span>{{ stat.percent }}%</span></span>
              <strong>{{ stat.label }}</strong></div>
          }
        </div>
      </div>
    </section>

    <section class="section-pad international" id="international">
      <div class="centered"><p class="eyebrow">Explore More</p><h2>Our International Packages</h2></div>
      <div class="international-grid">
        @for (item of gallery; track item.image) {
          <a [class.tall]="item.tall" routerLink="/packages" [queryParams]="{ type: item.type }">
            <img [src]="images + item.image" alt="" loading="lazy">
            <span>{{ item.label }} <b>$840</b></span>
          </a>
        }
      </div>
    </section>
    <app-testimonials />
  `,
})
export class AboutPage {
  protected readonly images = images;
  protected readonly copy = promoCopy;
  protected readonly stats = [
    { percent: 78, label: 'Vacations', color: '#4278ff' },
    { percent: 55, label: 'Honeymoon', color: '#ff6994' },
    { percent: 30, label: 'Musical Events', color: '#9b19ed' },
  ];
  protected readonly gallery = [
    { image: 'backpacker.png', label: 'Barcelona', type: 'City' },
    { image: 'adventure.png', label: 'Switzerland', type: 'Nature' },
    { image: 'rio.jpg', label: 'Rio de Janeiro', type: 'City', tall: true },
    { image: 'traveler.png', label: 'Barcelona', type: 'City' },
    { image: 'planeWindow.png', label: 'Tomorrowland', type: 'City' },
    { image: 'sunset.png', label: 'Los Angeles', type: 'City' },
    { image: 'field.png', label: 'India', type: 'Nature' },
    { image: 'green.png', label: 'Barcelona', type: 'Nature' },
    { image: 'beach.png', label: 'Maldives', type: 'Honeymoon' },
    { image: 'mountainLake.png', label: 'Barcelona', type: 'Nature' },
    { image: 'ridge.png', label: 'Pakistan', type: 'Nature' },
  ];
}
