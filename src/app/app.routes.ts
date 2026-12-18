import { inject } from '@angular/core';
import { Router, Routes } from '@angular/router';
import { HomePage } from './home';
import { TourCatalog } from './travel.service';

export const routes: Routes = [
  { path: '', pathMatch: 'full', title: 'Travel | Home', component: HomePage },
  { path: 'about', title: 'Travel | About Us', loadComponent: () => import('./about').then((m) => m.AboutPage) },
  { path: 'packages', title: 'Travel | Tour Packages', loadComponent: () => import('./packages').then((m) => m.PackagesPage) },
  {
    path: 'packages/:slug',
    title: 'Travel | Tour Information',
    canActivate: [(route) => !!inject(TourCatalog).find(route.paramMap.get('slug')) || inject(Router).createUrlTree(['/packages'])],
    loadComponent: () => import('./tour-detail').then((m) => m.TourDetailPage),
  },
  { path: 'login', title: 'Travel | Log In', loadComponent: () => import('./login').then((m) => m.LoginPage) },
  { path: '**', redirectTo: '' },
];
