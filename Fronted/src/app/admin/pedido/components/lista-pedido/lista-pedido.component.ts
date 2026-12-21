import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PrimengModule } from '../../../../primeng/primeng.module';
import { PedidoService } from '../../../../services/pedido.service';

@Component({
  selector: 'app-lista-pedido',
  standalone: true,
  imports: [CommonModule, PrimengModule],
  templateUrl: './lista-pedido.component.html',
  styleUrl: './lista-pedido.component.scss',
})
export class ListaPedidoComponent implements OnInit {
  private pedidoService = inject(PedidoService);
  mostrar_pedido = false;
  detalle_pedido: any = null;
  pedidos: any[] = [];

  ngOnInit() {
    this.getPedidos();
  }

  getPedidos() {
    const meta = JSON.parse(localStorage.getItem('pedidos_meta') || '{}');
    this.pedidoService.funListar().subscribe((res: any) => {
      const lista = res?.data ?? res ?? [];
      this.pedidos = lista.map((p: any) => ({
        ...p,
        cliente: p.cliente ?? meta[p.id]?.cliente ?? { nombre_completo: 'Sin registrar', dni: '-', telefono: '-' },
        productos: p.productos ?? meta[p.id]?.productos ?? [],
        total: p.total ?? meta[p.id]?.total ?? 0,
      }));
    });
  }

  showDialogPedido(pedido: any) {
    this.detalle_pedido = pedido;
    this.mostrar_pedido = true;
  }
}