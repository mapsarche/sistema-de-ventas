import { Routes } from '@angular/router';
import { AuthComponent } from './components/auth/auth.component';
import { CategoriaComponent } from './components/categoria/categoria';
import { ProductoComponent } from './components/producto/producto.component';
import { OrderComponent } from './components/orders/order.component';
import { UserComponent } from './components/user/user.component';

export const routes: Routes = [
  { path: 'login', component: AuthComponent },
  { path: 'categoria', component: CategoriaComponent },
  { path: 'productos', component: ProductoComponent },
  { path: 'orders', component: OrderComponent },
  { path: 'users', component: UserComponent },
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: '**', redirectTo: 'login' },
];