import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PrimengModule } from '../../../../primeng/primeng.module';
import { ProductoService } from '../../../../services/producto.service';
import { ClienteService } from '../../../../services/cliente.service';
import { PedidoService } from '../../../../services/pedido.service';

@Component({
  selector: 'app-nuevo-pedido',
  standalone: true,
  imports: [CommonModule, FormsModule, PrimengModule],
  templateUrl: './nuevo-pedido.component.html',
  styleUrl: './nuevo-pedido.component.scss',
})
export class NuevoPedidoComponent {
  private productoService = inject(ProductoService);
  private clienteService = inject(ClienteService);
  private pedidoService = inject(PedidoService);

  loading = false;
  totalRecords = 0;
  buscador = '';
  products: any[] = [];
  cols: any[] = [];
  carrito: any[] = [];

  buscar_cliente = '';
  cliente: any = { nombre_completo: '', dni: '', telefono: '' };
  cliente_seleccionado: any = null;
  visible_nuevoCliente = false;
  submitted = false;
  mensajePedido = '';

  loadProductos(event: any) {
    this.loading = true;
    const page = event.first / event.rows + 1;
    this.listar(page, event.rows);
  }

  listar(page = 1, limit = 10) {
    this.productoService.funListar2(this.buscador, '', page, limit).subscribe((res: any) => {
      this.products = res?.data ?? res ?? [];
      this.totalRecords = res?.total ?? this.products.length;
      this.loading = false;
    });
  }

  buscar(event: KeyboardEvent) {
    if (event.key === 'Enter' || this.buscador === '') {
      this.listar();
    }
  }

  addcarrito(prod: any) {
    const item = {
      producto_id: prod.id,
      nombre: prod.nombre,
      precio: Number(prod.precio),
      cantidad: 1,
      stock: Number(prod.stock ?? 9999),
    };
    const existente = this.carrito.find((el) => el.producto_id === item.producto_id);
    if (existente) {
      this.aumentarCantidad(existente);
      return;
    }
    this.carrito.push(item);
  }

  aumentarCantidad(prod: any) {
    if (prod.cantidad < prod.stock) prod.cantidad++;
  }

  reducirCantidad(prod: any) {
    if (prod.cantidad > 1) prod.cantidad--;
  }

  quitarCarrito(prod: any) {
    const i = this.carrito.indexOf(prod);
    if (i !== -1) this.carrito.splice(i, 1);
  }

  buscarCliente(event: KeyboardEvent) {
    const q = this.buscar_cliente.trim();
    if (event.key === 'Enter' && q) {
      this.clienteService.buscarCliente(q).subscribe({
        next: (res: any) => {
          const lista = Array.isArray(res) ? res : (res?.data ?? []);
          this.cliente_seleccionado = lista[0] ?? null;
          if (!this.cliente_seleccionado) {
            this.mensajePedido = 'Cliente no encontrado; créalo con Nuevo Cliente.';
          }
        },
        error: () => {
          this.mensajePedido = 'Error buscando cliente en backend.';
        },
      });
    }
  }

  nuevoClienteDialog() {
    this.cliente = { nombre_completo: '', dni: '', telefono: '' };
    this.submitted = false;
    this.visible_nuevoCliente = true;
  }

  guardarCliente() {
    this.submitted = true;
    if (!this.cliente.nombre_completo || !this.cliente.dni) return;

    this.clienteService.funGuardar(this.cliente).subscribe({
      next: (res: any) => {
        this.cliente_seleccionado = res?.data ?? res;
        this.visible_nuevoCliente = false;
        this.mensajePedido = `Cliente #${this.cliente_seleccionado.id} guardado.`;
      },
      error: (err) => {
        this.mensajePedido = `Error ${err?.status || ''} al guardar cliente.`;
      },
    });
  }

  generarPedido() {
    if (!this.carrito.length) {
      this.mensajePedido = 'Agrega al menos un producto al carrito.';
      return;
    }

    const total = Number(
      this.carrito.reduce((acc, el) => acc + Number(el.precio) * Number(el.cantidad), 0).toFixed(2),
    );

    const rawUser = localStorage.getItem('user');
    let userId = 1;
    try {
      const parsed = rawUser ? JSON.parse(rawUser) : null;
      userId = Number(parsed?.id ?? parsed?.userId ?? localStorage.getItem('userId') ?? 1) || 1;
    } catch {
      userId = 1;
    }

    const payload = {
      fecha: new Date().toISOString().slice(0, 10),
      total,
      estado: 'PENDIENTE',
      userId,
    };

    const productosSnapshot = this.carrito.map((x) => ({
      id: x.producto_id,
      nombre: x.nombre,
      cantidad: x.cantidad,
      precio: x.precio,
    }));

    const clienteSnapshot = this.cliente_seleccionado ?? {
      nombre_completo: 'Consumidor Final',
      dni: '-',
      telefono: '-',
    };

    this.pedidoService.funGuardar(payload).subscribe({
      next: (res: any) => {
        const id = res?.id ?? res?.data?.id ?? Date.now();
        const meta = JSON.parse(localStorage.getItem('pedidos_meta') || '{}');
        meta[id] = { cliente: clienteSnapshot, productos: productosSnapshot, total };
        localStorage.setItem('pedidos_meta', JSON.stringify(meta));
        this.carrito = [];
        this.mensajePedido = `Pedido #${id} guardado correctamente.`;
      },
      error: (err) => {
        this.mensajePedido = `Error ${err?.status || ''} al guardar pedido.`;
      },
    });
  }
}