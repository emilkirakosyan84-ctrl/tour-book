import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter, map } from 'rxjs';
import { DemoSession } from './travel.service';
import { TrimDirective } from './travel-ui';

@Component({
  imports: [RouterOutlet, RouterLink, RouterLinkActive, ReactiveFormsModule, TrimDirective],
  selector: 'app-root',
  templateUrl: './shell.html',
})
export class App {
  private readonly router = inject(Router);
  protected readonly session = inject(DemoSession);
  private readonly overrideMenu = signal<boolean | null>(null);
  protected readonly path = toSignal(this.router.events.pipe(
    filter((event): event is NavigationEnd => event instanceof NavigationEnd),
    map((event) => {
      this.overrideMenu.set(null);
      return event.urlAfterRedirects.split(/[?#]/)[0];
    }),
  ), { initialValue: this.router.url.split(/[?#]/)[0] });
  protected readonly isLogin = computed(() => this.path() === '/login');
  protected readonly menuOpen = computed(() => this.overrideMenu() ?? this.path() === '/');
  protected readonly newsletter = inject(FormBuilder).nonNullable.control('', [Validators.required, Validators.email]);
  protected readonly newsletterMessage = signal('');

  protected toggleMenu() {
    this.overrideMenu.set(!this.menuOpen());
  }

  protected closeMenu() {
    this.overrideMenu.set(false);
  }

  protected subscribe() {
    this.newsletter.setValue(this.newsletter.value.trim());
    this.newsletter.markAsTouched();
    if (this.newsletter.invalid) {
      this.newsletterMessage.set('Enter a valid email address.');
      return;
    }
    this.newsletter.reset();
    this.newsletterMessage.set('Thanks! This demo does not send emails.');
  }
}
