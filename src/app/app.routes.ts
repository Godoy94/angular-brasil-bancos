import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    title: 'Brasil Bancos — Diretório de bancos e indicadores',
    loadComponent: () => import('./pages/banks-page/banks-page').then((m) => m.BanksPageComponent),
  },
  { path: '**', redirectTo: '' },
];
