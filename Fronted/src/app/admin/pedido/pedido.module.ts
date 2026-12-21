import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PrimengModule } from '../../primeng/primeng.module';
import { NuevoPedidoComponent } from './components/nuevo-pedido/nuevo-pedido.component';
import { ListaPedidoComponent } from './components/lista-pedido/lista-pedido.component';

@NgModule({
  imports: [CommonModule, FormsModule, PrimengModule, NuevoPedidoComponent, ListaPedidoComponent],
  exports: [NuevoPedidoComponent, ListaPedidoComponent]
})
export class PedidoModule {}
