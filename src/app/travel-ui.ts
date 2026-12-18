import { Component, Directive, inject, input, signal } from '@angular/core';
import { NgControl } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Tour } from './travel.service';

@Directive({
  selector: 'input[appTrim]',
  host: { '(blur)': 'trim()' },
})
export class TrimDirective {
  private readonly field = inject(NgControl, { self: true });

  protected trim() {
    const control = this.field.control;
    if (typeof control?.value === 'string' && control.value !== control.value.trim()) {
      control.setValue(control.value.trim());
    }
  }
}

@Directive({
  selector: 'button[appPasswordToggle]',
  exportAs: 'passwordToggle',
  host: {
    type: 'button',
    '(click)': 'toggle()',
    '[attr.aria-label]': 'visible() ? "Hide password" : "Show password"',
  },
})
export class PasswordToggleDirective {
  readonly visible = signal(false);

  protected toggle() {
    this.visible.update((visible) => !visible);
  }
}

export const tourCopy = 'Ex optio sequi et quos praesentium in nostrum labore nam rerum iusto aut magni nesciunt? Quo quidem neque iste expedita est dolor.';
export const promoCopy = 'Et labore harum non nobis ipsum eum molestias mollitia et corporis praesentium a laudantium internos. Non quis eius quo eligendi corrupti et fugiat nulla qui soluta recusandae in maxime quasi aut ducimus illum aut optio quibusdam!';
export const images = '/travel/';

@Component({
  selector: 'app-travel-hero',
  template: `
    <section class="page-hero" [class]="theme()">
      <div><p>{{ kicker() }}</p><h1>{{ heading() }}</h1></div>
    </section>
  `,
})
export class TravelHero {
  readonly theme = input.required<string>();
  readonly kicker = input.required<string>();
  readonly heading = input.required<string>();
}

@Component({
  selector: 'app-tour-card',
  imports: [RouterLink],
  template: `
    <a class="tour-card" [routerLink]="['/packages', tour().id]">
      <img [src]="images + tour().image" alt="" loading="lazy" width="305" height="238">
      <div class="tour-meta">
        <span><svg class="icon"><use href="#calendar"/></svg> {{ date() }}</span>
        <span><svg class="icon"><use href="#people"/></svg> 120+ People</span>
      </div>
      <div class="tour-card-copy">
        <h2>{{ tour().name }}</h2>
        <p>Qui Tempore Voluptate Qui Quia Commodi Rem Praesentium Alias Et.</p>
        <span>{{ tour().price.toLocaleString('en-US') }} $</span>
        <span class="rating"> <b>★</b> {{ tour().rating }}</span>
      </div>
    </a>
  `,
})
export class TourCard {
  readonly tour = input.required<Tour>();
  protected readonly images = images;
  protected date() {
    return new Intl.DateTimeFormat('en-GB', {
      day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC',
    }).format(new Date(this.tour().date));
  }
}

@Component({
  selector: 'app-testimonials',
  template: `
    <section class="testimonials">
      <p class="eyebrow">Promotion</p>
      <h2>See What Our Clients Say<br> About Us</h2>
      <article class="quote" aria-live="polite">
        <img [src]="images + reviews[index()].photo" alt="" loading="lazy">
        <p>{{ reviews[index()].quote }}</p>
        <strong>{{ reviews[index()].name }}</strong>
        <button type="button" class="previous" (click)="move(-1)" aria-label="Previous review">←</button>
        <button type="button" class="next" (click)="move(1)" aria-label="Next review">→</button>
      </article>
      <span class="quote-dash" aria-hidden="true"></span>
    </section>
  `,
})
export class Testimonials {
  protected readonly images = images;
  protected readonly index = signal(0);
  protected readonly reviews = [
    { photo: 'reviewer.jpg', quote: 'Vel officiis dolor ea illo aut eligendi ullam non laudantium magnam et recusandae molestiae sit iure unde aut voluptate quaerat. Id sunt provident quo possimus impedit vel doloremque obcaecati qui ullam consectetur et ipsum omnis.', name: 'Christine Beckam – Designer' },
    { photo: 'person2.png', quote: 'The itinerary gave us time to explore the villages and lakes at our own pace. The guide made the whole trip easy.', name: 'Amelia – Traveller' },
    { photo: 'person3.png', quote: 'Our favourite part was the train ride into the mountains. We would book this tour again.', name: 'Daniel – Traveller' },
  ];

  protected move(direction: number) {
    this.index.update((index) => (index + direction + this.reviews.length) % this.reviews.length);
  }
}
