// Fronted/src/app/app.routes.ts
import { Routes } from '@angular/router';
import { AuthComponent } from './components/auth/auth.component';
import { CategoriaComponent } from './components/categoria/categoria';
import { ProductoComponent } from './components/producto/producto.component';
import { OrderComponent } from './components/orders/order.component';
import { UserComponent } from './components/user/user.component';
import { authGuard } from './guards/auth.guard';

export const routes: Routes = [
  { path: 'login', component: AuthComponent },
  { path: 'categoria', component: CategoriaComponent, canActivate: [authGuard] },
  { path: 'productos', component: ProductoComponent, canActivate: [authGuard] },
  { path: 'orders', component: OrderComponent, canActivate: [authGuard] },
  { path: 'users', component: UserComponent, canActivate: [authGuard] },
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: '**', redirectTo: 'login' },
];