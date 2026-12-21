import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProductoService } from '../../services/producto.service';
import { Producto } from '../../models/producto.interface';
import { PrimengModule } from '../../primeng/primeng.module';

@Component({
  selector: 'app-producto',
  standalone: true,
  imports: [CommonModule, FormsModule, PrimengModule],
  templateUrl: './producto.component.html',
})
export class ProductoComponent implements OnInit {
  productos: Producto[] = [];
  total: number = 0;
  page: number = 1;
  rows: number = 10;
  lastPage: number = 1;
  q: string = '';
  sort: string = '';
  loading: boolean = false;

  visible: boolean = false;
  producto_id: number = -1;
  uploadedFiles: any[] = [];

  categorias: any[] = [
    { name: 'Ropa Dama', code: 'RD' },
    { name: 'Ropa Caballero', code: 'RC' },
    { name: 'Herramientas', code: 'He' },
    { name: 'Tecnología', code: 'Tec' },
    { name: 'Hogar', code: 'Hgr' },
  ];

  nuevoProducto: Producto = {
    nombre: '',
    descripcion: '',
    precio: 0,
    stock: 0,
    categoryId: 0,
  };

  constructor(public productoService: ProductoService) {}

  ngOnInit(): void {
    this.cargarProductos();
  }

  cargarProductos(): void {
    this.loading = true;
    this.productoService.funListar2(this.q, this.sort, this.page, this.rows).subscribe({
      next: (res: any) => {
        this.productos = res.data ?? [];
        this.total = res.total ?? 0;
        this.page = res.page ?? 1;
        this.lastPage = res.last_page ?? 1;
        this.loading = false;
      },
      error: (err: any) => {
        console.error('Error al cargar productos:', err);
        this.loading = false;
      },
    });
  }

  loadProductos(event: any): void {
    this.rows = event.rows ?? 10;
    this.page = Math.floor((event.first ?? 0) / this.rows) + 1;
    this.cargarProductos();
  }

  buscar(event: KeyboardEvent): void {
    if (event.key === 'Enter' || this.q.trim() === '') {
      this.page = 1;
      this.cargarProductos();
    }
  }

  openDialogImagen(id: number): void {
    this.producto_id = id;
    this.uploadedFiles = [];
    this.visible = true;
  }

  subirImagen(event: any): void {
    const archivo: File | undefined = event?.files?.[0];
    if (!archivo || this.producto_id === -1) {
      alert('Selecciona una imagen antes de subir.');
      return;
    }

    const formData = new FormData();
    formData.append('imagen', archivo, archivo.name);

    this.productoService.actualizarImagen(this.producto_id, formData).subscribe({
      next: () => {
        this.visible = false;
        this.producto_id = -1;
        this.uploadedFiles = [];
        this.cargarProductos();
      },
      error: (err: any) => {
        const detalle = err?.error?.message || err?.message || 'Error desconocido';
        console.error('Error al subir imagen:', err);
        alert(`No se pudo subir la imagen (${err?.status ?? ''}): ${JSON.stringify(detalle)}`);
      },
    });
  }

  guardarProducto(): void {
    if (!this.nuevoProducto.nombre || this.nuevoProducto.precio <= 0) {
      alert('Por favor, completa el nombre y un precio válido.');
      return;
    }

    this.productoService.crearProducto(this.nuevoProducto).subscribe({
      next: () => {
        alert('¡Producto registrado con éxito!');
        this.cargarProductos();
        this.nuevoProducto = { nombre: '', descripcion: '', precio: 0, stock: 0, categoryId: 0 };
      },
      error: (err: any) => {
        console.error('Error al registrar producto:', err);
        alert('Hubo un error al registrar el producto.');
      },
    });
  }

  eliminarProducto(id: number): void {
    if (confirm('¿Estás seguro de eliminar este producto?')) {
      this.productoService.eliminarProducto(id).subscribe({
        next: () => {
          alert('Producto eliminado con éxito');
          this.cargarProductos();
        },
        error: (err: any) => {
          console.error('Error al eliminar:', err);
          alert('No se pudo eliminar el producto.');
        },
      });
    }
  }
}