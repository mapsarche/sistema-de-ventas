import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class PedidoService {
  private http = inject(HttpClient);
  private url = 'http://localhost:3000/orders';

  funListar(): Observable<any> {
    return this.http.get(this.url);
  }

  funGuardar(data: { fecha: string; total: number; estado: string; userId: number }): Observable<any> {
    return this.http.post(this.url, data);
  }
}