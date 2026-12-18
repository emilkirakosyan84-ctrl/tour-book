import { Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { TourCatalog } from './travel.service';
import { images, tourCopy, TravelHero, TrimDirective } from './travel-ui';

@Component({
  imports: [ReactiveFormsModule, RouterLink, TravelHero, TrimDirective],
  template: `
    <app-travel-hero theme="detail-hero" kicker="Explore" heading="Landscapes" />
    <section class="wrap tour-panel detail-panel">
      <nav class="panel-tabs" aria-label="Tour sections">
        @for (tab of tabs; track tab.target) {
          <a [class.selected]="activeSection() === tab.target" [routerLink]="[]" [fragment]="tab.target"><svg class="icon"><use [attr.href]="'#' + tab.icon"/></svg>{{ tab.label }}</a>
        }
      </nav>
      <div class="panel-grid">
        <article class="tour-info" id="information">
          <div class="tour-heading">
            <h2>{{ tour().name }}</h2>
            <span class="price">{{ price().toLocaleString('en-US') }} $ <span class="muted">/ Per Couple</span></span>
          </div>
          <p class="review-line"><span class="stars" [attr.aria-label]="tour().rating + ' out of 5'">★★★★★</span> <span>(2.3k review)</span></p>
          <p class="tour-description">{{ copy }} Ut quasi maxime ut deserunt autem at praesentium voluptatem aut libero nisi. Et eligendi sint ab cumque veritatis aut provident aliquam. Aut aspernatur consequuntur eum quaerat distinctio ut inventore aliquid et quasi alias ut rerum suscipit et nihil deleniti. {{ copy }} Ut quasi maxime ut deserunt autem at praesentium voluptatem aut libero nisi.</p>
          <dl class="facts">
            <div id="location"><dt>Destination</dt><dd>: {{ tour().place }}</dd></div>
            <div id="schedule"><dt>Departure</dt><dd>: Main Square, New City</dd></div>
            <div><dt>Departure Time</dt><dd>: Approximately 08 : 10 AM</dd></div>
            <div><dt>Return Time</dt><dd>: Approximately 07 : 20 PM</dd></div>
            <div><dt>Dress Code</dt><dd>: Casual, comfortable and light</dd></div>
            <div><dt>Not Included</dt><dd>⊗ Gallery Ticket　　⊗ Lunch</dd></div>
            <div><dt>Included</dt><dd>⊙ 5 star Accommodations　　⊙ Airport Transfer<br>⊙ Breakfast　　⊙ Personal Guide</dd></div>
          </dl>
          <section class="detail-gallery" id="gallery">
            <h2>From our gallery</h2><p>{{ copy }}</p>
            <div>
              @for (photo of gallery(); track photo) {
                <img [src]="images + photo" [alt]="tour().name + ' tour scenery'" loading="lazy">
              }
            </div>
          </section>
        </article>
        <aside>
          <form class="sidebar-form" id="book-tour" [formGroup]="booking" (ngSubmit)="book()" (input)="status.set('')">
            <h2>Book This Tour</h2><p>{{ copy }}</p>
            <label class="icon-field"><svg class="icon"><use href="#people"/></svg><input appTrim formControlName="name" autocomplete="name" placeholder="Name" aria-label="Name"></label>
            <label class="icon-field"><svg class="icon"><use href="#mail"/></svg><input appTrim type="email" formControlName="email" autocomplete="email" placeholder="Email" aria-label="Email"></label>
            <label class="icon-field"><svg class="icon"><use href="#mail"/></svg><input appTrim type="email" formControlName="confirm" placeholder="Confirm Email" aria-label="Confirm email"></label>
            <label class="icon-field"><svg class="icon"><use href="#phone"/></svg><input type="tel" formControlName="phone" autocomplete="tel" placeholder="Phone" aria-label="Phone"></label>
            <label class="icon-field"><svg class="icon"><use href="#calendar"/></svg><input type="date" formControlName="date" aria-label="Booking date" [class.date-empty]="!booking.controls.date.value"><span class="date-label">dd-mm-yy</span></label>
            <label class="icon-field"><svg class="icon"><use href="#people"/></svg><input type="number" formControlName="tickets" min="1" max="20" placeholder="Number of ticket" aria-label="Number of tickets"></label>
            <label class="icon-field"><svg class="icon"><use href="#edit"/></svg><textarea formControlName="message" rows="2" placeholder="Message" aria-label="Message"></textarea></label>
            <button type="button" class="button" (click)="availability()">Check Availability</button>
            <button type="submit" class="button">Book Now</button>
            @if (status()) { <p class="form-status" role="status">{{ status() }}</p> }
          </form>
          <img class="luggage-art" [src]="images + 'luggage.jpg'" alt="" loading="lazy">
        </aside>
      </div>
    </section>
  `,
})
export class TourDetailPage {
  private readonly route = inject(ActivatedRoute);
  private readonly catalog = inject(TourCatalog);
  protected readonly images = images;
  protected readonly copy = tourCopy;
  protected readonly tour = signal(this.catalog.find(this.route.snapshot.paramMap.get('slug'))!);
  protected readonly activeSection = signal(this.route.snapshot.fragment ?? 'information');
  protected readonly price = computed(() => this.tour().id === 'switzerland' ? 1000 : this.tour().price);
  protected readonly gallery = computed(() => this.tour().id === 'switzerland'
    ? ['swiss.png', 'alps.png', 'hills.png', 'duskHills.png', 'valley.png', 'foggyHills.png']
    : [this.tour().image]);
  protected readonly tabs = [
    { target: 'information', label: 'Information', icon: 'info' },
    { target: 'schedule', label: 'Tour Plan', icon: 'calendar' },
    { target: 'location', label: 'Location', icon: 'pin' },
    { target: 'gallery', label: 'Gallery', icon: 'gallery' },
  ];
  protected readonly status = signal('');
  private readonly fb = inject(FormBuilder).nonNullable;
  protected readonly booking = this.fb.group({
    name: ['', [Validators.required, Validators.pattern(/\S/)]],
    email: ['', [Validators.required, Validators.email]],
    confirm: ['', [Validators.required, Validators.email]],
    phone: ['', [Validators.required, Validators.pattern(/^\+?[\d ()-]{6,24}$/)]],
    date: ['', Validators.required],
    tickets: this.fb.control<number | null>(null, [Validators.required, Validators.min(1), Validators.max(20), Validators.pattern(/^\d+$/)]),
    message: '',
  });

  constructor() {
    this.route.fragment.pipe(takeUntilDestroyed()).subscribe((fragment) => this.activeSection.set(fragment ?? 'information'));
    this.route.paramMap.pipe(takeUntilDestroyed()).subscribe((params) => {
      const tour = this.catalog.find(params.get('slug'));
      if (tour && tour !== this.tour()) {
        this.tour.set(tour);
        this.booking.reset();
        this.status.set('');
      }
    });
  }

  protected availability() {
    const { date, tickets } = this.booking.controls;
    date.markAsTouched();
    tickets.markAsTouched();
    this.status.set(date.invalid || tickets.invalid
      ? 'Choose a date and enter 1 to 20 tickets.'
      : 'Date and ticket count are valid. Live availability is not connected.');
  }

  protected book() {
    this.booking.markAllAsTouched();
    const { email, confirm } = this.booking.getRawValue();
    if (this.booking.invalid) {
      this.status.set('Enter your name, a valid email and phone, a date, and 1 to 20 tickets.');
    } else if (email.trim().toLowerCase() !== confirm.trim().toLowerCase()) {
      this.status.set('The email addresses must match.');
    } else {
      this.booking.reset();
      this.status.set('Demo booking complete. No reservation was made.');
    }
  }
}
