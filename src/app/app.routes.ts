import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./features/delivery-simulator/pages/simulator-dashboard/simulator-dashboard.page').then(
        (module) => module.SimulatorDashboardPage,
      ),
  },
  { path: '**', redirectTo: '' },
];
