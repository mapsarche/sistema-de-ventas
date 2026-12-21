import { Routes } from '@angular/router';
import { AuthComponent } from './components/auth/auth.component';
import { CategoriaComponent } from './components/categoria/categoria';
import { ProductoComponent } from './components/producto/producto.component';
import { OrderComponent } from './components/orders/order.component';
import { UserComponent } from './components/user/user.component';
import { NuevoPedidoComponent } from './admin/pedido/components/nuevo-pedido/nuevo-pedido.component';
import { ListaPedidoComponent } from './admin/pedido/components/lista-pedido/lista-pedido.component';
import { authGuard } from './guards/auth.guard';

export const routes: Routes = [
  { path: 'login', component: AuthComponent },
  { path: 'categoria', component: CategoriaComponent, canActivate: [authGuard] },
  { path: 'productos', component: ProductoComponent, canActivate: [authGuard] },
  { path: 'orders', component: OrderComponent, canActivate: [authGuard] },
  { path: 'users', component: UserComponent, canActivate: [authGuard] },
  { path: 'pedido/nuevo', component: NuevoPedidoComponent, canActivate: [authGuard] },
  { path: 'pedido', component: ListaPedidoComponent, canActivate: [authGuard] },
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: '**', redirectTo: 'login' },
];