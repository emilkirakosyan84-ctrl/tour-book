import { Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Sort, TourCatalog, TourFilters } from './travel.service';
import { images, TourCard, tourCopy, TravelHero, TrimDirective } from './travel-ui';

@Component({
  imports: [ReactiveFormsModule, TourCard, TravelHero, TrimDirective],
  template: `
    <app-travel-hero theme="archive-hero" kicker="Search Tour" heading="Travel With Us" />
    <section class="wrap tour-panel archive-panel" aria-label="Tour packages">
      <div class="panel-tabs" aria-label="Sort packages">
        @for (option of sorts; track option.value) {
          <button type="button" [class.selected]="sort() === option.value" [attr.aria-pressed]="sort() === option.value" (click)="orderBy(option.value)">
            <svg class="icon"><use [attr.href]="'#' + option.icon"/></svg>{{ option.label }}
          </button>
        }
      </div>
      <div class="panel-grid archive-grid">
        <div class="listing">
          @for (tour of pageTours(); track tour.id) {
            <app-tour-card [tour]="tour" />
          } @empty {
            <p class="empty-state" role="status">No tours match those filters. Try another destination or price.</p>
          }
          @if (pageCount() > 1) {
            <nav class="pagination" aria-label="Package pages">
              <button type="button" aria-label="Previous page" [disabled]="page() === 1" (click)="page.update(previous)">‹</button>
              @for (number of pages(); track number) {
                <button type="button" [attr.aria-current]="number === page() ? 'page' : null" (click)="page.set(number)">{{ number }}</button>
              }
              <button type="button" aria-label="Next page" [disabled]="page() === pageCount()" (click)="page.update(next)">›</button>
            </nav>
          }
        </div>
        <aside>
          <form class="sidebar-form" [formGroup]="form" (ngSubmit)="applyFilters()">
            <h2>Plan Your Trip</h2><p>{{ copy }}</p>
            <label class="icon-field"><svg class="icon"><use href="#search"/></svg><input appTrim formControlName="q" placeholder="Search Tour" aria-label="Search tour"></label>
            <label class="icon-field"><svg class="icon"><use href="#pin"/></svg><input appTrim formControlName="where" placeholder="Where To?" aria-label="Where to?"></label>
            <label class="icon-field"><svg class="icon"><use href="#calendar"/></svg><input type="date" formControlName="date" aria-label="Tour date" [class.date-empty]="!form.controls.date.value"><span class="date-label">Date</span></label>
            <label class="range-label" for="tour-price">Filter By Price</label>
            <input id="tour-price" type="range" min="12" max="3600" step="1" formControlName="price" #price>
            <p class="range-value">Price: $12 – \${{ price.value }}</p>
            @if (activeFilters()) {
              <button type="button" class="text-button" (click)="resetFilters()">Clear filters</button>
            }
            <button type="submit" class="button">Book Now</button>
          </form>
          <img class="luggage-art" [src]="images + 'luggage.jpg'" alt="" loading="lazy">
        </aside>
      </div>
    </section>
  `,
})
export class PackagesPage {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly catalog = inject(TourCatalog);
  protected readonly images = images;
  protected readonly copy = tourCopy;
  protected readonly form = inject(FormBuilder).nonNullable.group({ q: '', where: '', date: '', price: 3600 });
  protected readonly sort = signal<Sort | undefined>(undefined);
  protected readonly page = signal(1);
  protected readonly sorts: { value: Sort; label: string; icon: string }[] = [
    { value: 'date', label: 'Date', icon: 'calendar' },
    { value: 'price-up', label: 'Price Low To High', icon: 'upload' },
    { value: 'price-down', label: 'Price High To Low', icon: 'download' },
    { value: 'name', label: 'Name (A–Z)', icon: 'edit' },
  ];
  private readonly filters = signal<TourFilters>({});
  protected readonly activeFilters = computed(() => Object.values(this.filters()).some(Boolean));
  private readonly results = computed(() => this.catalog.search(this.filters(), this.sort()));
  protected readonly pageCount = computed(() => Math.ceil(this.results().length / 6));
  protected readonly pages = computed(() => Array.from({ length: this.pageCount() }, (_, i) => i + 1));
  protected readonly pageTours = computed(() => this.results().slice((this.page() - 1) * 6, this.page() * 6));
  protected readonly next = (page: number) => page + 1;
  protected readonly previous = (page: number) => page - 1;

  constructor() {
    this.route.queryParamMap.pipe(takeUntilDestroyed()).subscribe((query) => {
      const q = query.get('q') ?? '';
      const where = query.get('where') ?? '';
      const date = query.get('date') ?? '';
      const rawPrice = Number(query.get('price') ?? 3600);
      const price = Number.isFinite(rawPrice) ? Math.min(3600, Math.max(12, rawPrice)) : 3600;
      this.form.setValue({ q, where, date, price });
      this.filters.set({ q, where, date, price: price < 3600 ? price : undefined, type: query.get('type'), duration: query.get('duration') });
      this.page.set(1);
    });
  }

  protected orderBy(sort: Sort) {
    this.sort.set(sort);
    this.page.set(1);
  }

  protected applyFilters() {
    const { q, where, date, price } = this.form.getRawValue();
    void this.router.navigate([], {
      relativeTo: this.route, queryParamsHandling: 'merge',
      queryParams: { q: q.trim() || null, where: where.trim() || null, date: date || null, price: price < 3600 ? price : null },
    });
  }

  protected resetFilters() {
    void this.router.navigate(['/packages']);
  }
}
