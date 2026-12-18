import { Component, inject, input } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { TourCatalog } from './travel.service';
import { images, promoCopy, Testimonials, TrimDirective } from './travel-ui';

@Component({
  selector: 'app-home',
  imports: [ReactiveFormsModule, RouterLink, Testimonials, TrimDirective],
  templateUrl: './home.html',
})
export class HomePage {
  readonly backdrop = input(false);
  private readonly router = inject(Router);
  private readonly catalog = inject(TourCatalog);
  protected readonly images = images;
  protected readonly copy = promoCopy;
  protected readonly search = inject(FormBuilder).nonNullable.group({ where: '', type: '', duration: '' });
  protected readonly partners = ['emirates', 'trivago', 'airbnb', 'turkish', 'swissair'];
  protected readonly services = [
    { image: 'guide', name: 'Guided Tours' },
    { image: 'flights', name: 'Best Flights Options' },
    { image: 'religious', name: 'Religious Tours' },
    { image: 'medical', name: 'Medical Insurance' },
  ];
  protected readonly steps = [
    { icon: 'pin', title: 'Choose Destination' },
    { icon: 'calendar', title: 'Check Availability' },
    { icon: 'people', title: 'Let’s Go' },
  ];
  protected readonly cities = [
    { name: 'London', photo: 'london.jpg', price: 700 },
    { name: 'Rome', photo: 'rome.jpg', price: 800 },
    { name: 'Colosseum', photo: 'colosseum.jpg', price: 500 },
    { name: 'Berlin', photo: 'berlin.jpg', price: 400 },
  ];
  protected readonly featured = [
    { tour: this.catalog.find('switzerland')!, image: 'homeSwiss.png', flag: 'swissFlag.png', place: 'Europe', price: 1000 },
    { tour: this.catalog.find('amazon')!, image: 'toucan.png', flag: 'brazilFlag.png', place: 'Brazil', price: 1223 },
    { tour: this.catalog.find('giza')!, image: 'egypt.png', flag: 'egyptFlag.png', place: 'Egypt', price: 1200 },
  ];

  protected findTours() {
    const { where, type, duration } = this.search.getRawValue();
    void this.router.navigate(['/packages'], {
      queryParams: { where: where.trim() || null, type: type || null, duration: duration || null },
    });
  }
}
