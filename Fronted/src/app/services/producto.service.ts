// src/app/admin/inventario/services/producto.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Producto } from '../models/producto.interface';

@Injectable({
  providedIn: 'root',
})
export class ProductoService {
  private apiUrl = 'http://localhost:3000/products';

  constructor(private http: HttpClient) {}

  getProductos(): Observable<Producto[]> {
    return this.http.get<Producto[]>(this.apiUrl);
  }

  funListar2(
    q: string = '',
    sort: string = '',
    page: number = 1,
    limit: number = 10,
  ): Observable<any> {
    return this.http.get<any>(
      `${this.apiUrl}/back?q=${encodeURIComponent(q)}&sort=${encodeURIComponent(sort)}&page=${page}&limit=${limit}`,
    );
  }

  crearProducto(producto: Producto): Observable<Producto> {
    return this.http.post<Producto>(this.apiUrl, producto);
  }

  actualizarImagen(id: number, formData: FormData): Observable<any> {
    return this.http.post(`${this.apiUrl}/${id}/actualizar-img`, formData);
  }

  getImagenUrl(nombreArchivo: string): string {
    return `${this.apiUrl}/file/${nombreArchivo}`;
  }

  eliminarProducto(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }
}