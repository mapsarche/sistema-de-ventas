// Fronted/src/app/components/categoria/categoria.ts
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CategoriaService } from '../../services/categoria.service';
import { Categoria } from '../../models/categoria.interface';

@Component({
  selector: 'app-categoria',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './categoria.html',
})
export class CategoriaComponent implements OnInit {
  categorias: Categoria[] = [];
  loading = false;
  errorMsg = '';

  nuevaCategoria: Categoria = {
    nombre: '',
    descripcion: '',
  };

  constructor(private categoriaService: CategoriaService) {}

  ngOnInit(): void {
    this.cargarCategorias();
  }

  cargarCategorias(): void {
    this.loading = true;
    this.errorMsg = '';
    this.categoriaService.getCategorias().subscribe({
      next: (data) => {
        this.categorias = data;
        this.loading = false;
      },
      error: (err) => {
        console.error('Error al cargar categorías:', err);
        this.errorMsg = 'No se pudieron cargar las categorías.';
        this.loading = false;
      },
    });
  }

  guardarCategoria(): void {
    if (!this.nuevaCategoria.nombre.trim()) {
      alert('El nombre de la categoría es obligatorio.');
      return;
    }

    const payload: Categoria = {
      nombre: this.nuevaCategoria.nombre.trim(),
      descripcion: (this.nuevaCategoria.descripcion || '').trim(),
    };

    this.categoriaService.crearCategoria(payload).subscribe({
      next: () => {
        alert('¡Categoría registrada con éxito!');
        this.nuevaCategoria = { nombre: '', descripcion: '' };
        this.cargarCategorias();
      },
      error: (err) => {
        console.error('Error al registrar categoría:', err);
        alert('Hubo un error al registrar la categoría.');
      },
    });
  }

  eliminarCategoria(id: number): void {
    if (confirm('¿Estás seguro de eliminar esta categoría?')) {
      this.categoriaService.eliminarCategoria(id).subscribe({
        next: () => {
          alert('Categoría eliminada con éxito');
          this.cargarCategorias();
        },
        error: (err) => {
          console.error('Error al eliminar:', err);
          alert('No se pudo eliminar la categoría.');
        },
      });
    }
  }
}