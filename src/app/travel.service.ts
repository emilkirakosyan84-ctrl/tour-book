import { Injectable, signal } from '@angular/core';

export interface Tour {
  id: string;
  name: string;
  place: string;
  image: string;
  price: number;
  rating: string;
  days: number;
  date: string;
  type: string;
}

export interface TourFilters {
  q?: string | null;
  where?: string | null;
  date?: string | null;
  price?: number;
  type?: string | null;
  duration?: string | null;
}

export type Sort = 'date' | 'price-up' | 'price-down' | 'name';

const tours: Tour[] = [
  { id: 'switzerland', name: 'Switzerland', place: 'Zurich, Switzerland', image: 'peaks.png', price: 1100, rating: '5.0', days: 8, date: '2022-09-12', type: 'Nature' },
  { id: 'berlin', name: 'Berlin', place: 'Berlin, Germany', image: 'temple.png', price: 1230, rating: '4.9', days: 5, date: '2022-09-12', type: 'City' },
  { id: 'maldives', name: 'Maldives', place: 'Maldives', image: 'maldives.png', price: 3000, rating: '5.0', days: 8, date: '2022-11-18', type: 'Honeymoon' },
  { id: 'toronto', name: 'Torronto', place: 'Toronto, Canada', image: 'baku.png', price: 2000, rating: '4.8', days: 5, date: '2022-09-22', type: 'City' },
  { id: 'baku', name: 'Baku', place: 'Baku, Azerbaijan', image: 'cliffs.png', price: 1440, rating: '5.0', days: 5, date: '2022-09-12', type: 'City' },
  { id: 'chinese', name: 'Chinese', place: 'China', image: 'zhurich.png', price: 1200, rating: '4.3', days: 8, date: '2022-09-09', type: 'Nature' },
  { id: 'amazon', name: 'Amazon', place: 'Brazil', image: 'toucan.png', price: 1223, rating: '5.0', days: 8, date: '2022-10-12', type: 'Nature' },
  { id: 'giza', name: 'Giza', place: 'Egypt', image: 'egypt.png', price: 1200, rating: '5.0', days: 8, date: '2022-10-14', type: 'City' },
];

@Injectable({ providedIn: 'root' })
export class TourCatalog {
  find(id: string | null) {
    return tours.find((tour) => tour.id === id);
  }

  search(filters: TourFilters, sort?: Sort) {
    const query = filters.q?.trim().toLowerCase() ?? '';
    const where = filters.where?.trim().toLowerCase() ?? '';
    const results = tours.filter((tour) => {
      const location = `${tour.name} ${tour.place}`.toLowerCase();
      return location.includes(query) && location.includes(where)
        && (!filters.type || tour.type === filters.type)
        && (!filters.date || tour.date === filters.date)
        && (filters.price === undefined || tour.price <= filters.price)
        && (!filters.duration || (filters.duration === 'short' ? tour.days <= 7 : tour.days > 7));
    });

    switch (sort) {
      case 'date': return results.sort((a, b) => a.date.localeCompare(b.date));
      case 'name': return results.sort((a, b) => a.name.localeCompare(b.name));
      case 'price-up': return results.sort((a, b) => a.price - b.price);
      case 'price-down': return results.sort((a, b) => b.price - a.price);
      default: return results;
    }
  }
}

@Injectable({ providedIn: 'root' })
export class DemoSession {
  private readonly account = signal<string | null>(null);
  readonly email = this.account.asReadonly();

  signIn(email: string) {
    this.account.set(email.trim());
  }

  signOut() {
    this.account.set(null);
  }
}
