import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { App } from './app';
import { routes } from './app.routes';
import { DemoSession, TourCatalog } from './travel.service';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter(routes)],
    }).compileComponents();
  });

  async function render(path: string) {
    const fixture = TestBed.createComponent(App);
    const router = TestBed.inject(Router);
    fixture.detectChanges();
    await router.navigateByUrl(path);
    await fixture.whenStable();
    return { fixture, router, root: fixture.nativeElement as HTMLElement };
  }

  function fill(root: HTMLElement, name: string, value: string) {
    const input = root.querySelector<HTMLInputElement>(`input[formcontrolname="${name}"]`)!;
    input.value = value;
    input.dispatchEvent(new Event('input', { bubbles: true }));
  }

  const pages = [
    ['/', 'No matter where'],
    ['/about', 'About Us'],
    ['/packages', 'Travel With Us'],
    ['/packages/switzerland', 'Landscapes'],
    ['/login', 'Log In to Your Account'],
  ] as const;

  it('defines exactly five user-facing routes', () => {
    expect(routes.filter((route) => route.redirectTo === undefined)).toHaveLength(5);
  });

  it.each(pages)('renders %s', async (path, title) => {
    const { root } = await render(path);
    expect(root.querySelector(path === '/login' ? '[role="dialog"] h2' : 'main h1')?.textContent).toContain(title);
  });

  it('carries Home search terms into the package list', async () => {
    const { root, fixture, router } = await render('/');
    fill(root, 'where', '  Berlin  ');
    root.querySelector('form')!.dispatchEvent(new Event('submit', { cancelable: true }));
    await fixture.whenStable();
    expect(router.url).toBe('/packages?where=Berlin');
    expect([...root.querySelectorAll('.tour-card h2')].map((heading) => heading.textContent)).toEqual(['Berlin']);
  });

  it('redirects an unknown package to the archive', async () => {
    const { router } = await render('/packages/unknown');
    expect(router.url).toBe('/packages');
  });

  it('keeps detail navigation on the chosen tour and validates a demo booking', async () => {
    const { root, fixture, router } = await render('/packages/switzerland');
    root.querySelector<HTMLAnchorElement>('a[href$="#gallery"]')!.click();
    await fixture.whenStable();
    expect(router.url).toBe('/packages/switzerland#gallery');
    const submit = () => root.querySelector('.sidebar-form')!.dispatchEvent(new Event('submit', { cancelable: true }));
    fill(root, 'name', 'Alex');
    fill(root, 'email', 'alex@example.com');
    fill(root, 'confirm', 'wrong@example.com');
    fill(root, 'phone', '5551234567');
    fill(root, 'date', '2027-01-15');
    fill(root, 'tickets', '2');
    submit();
    await fixture.whenStable();
    expect(root.querySelector('.form-status')?.textContent).toContain('must match');
    fill(root, 'confirm', 'alex@example.com');
    submit();
    await fixture.whenStable();
    expect(root.querySelector('.form-status')?.textContent).toContain('No reservation was made');
  });

  it('validates demo login and never stores a password in the session', async () => {
    const { root, fixture, router } = await render('/login');
    const form = root.querySelector('[role="dialog"] form')!;
    const session = TestBed.inject(DemoSession);
    form.dispatchEvent(new Event('submit', { cancelable: true }));
    await fixture.whenStable();
    expect(root.querySelector('.field-error')?.textContent).toContain('valid email');
    expect(session.email()).toBeNull();
    fill(root, 'email', 'guest@example.com');
    fill(root, 'password', 'sample-123');
    root.querySelector<HTMLButtonElement>('[appPasswordToggle]')!.click();
    await fixture.whenStable();
    expect(root.querySelector('#travel-password')?.getAttribute('type')).toBe('text');
    form.dispatchEvent(new Event('submit', { cancelable: true }));
    await fixture.whenStable();
    expect(router.url).toBe('/');
    expect(session.email()).toBe('guest@example.com');
  });

  it('filters by budget and type and sorts the catalog', () => {
    const catalog = TestBed.inject(TourCatalog);
    const results = catalog.search({ type: 'Nature', price: 1220 }, 'price-down');
    expect(results.map((tour) => tour.id)).toEqual(['chinese', 'switzerland']);
  });
});
