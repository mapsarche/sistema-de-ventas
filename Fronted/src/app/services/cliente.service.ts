import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class ClienteService {
  private http = inject(HttpClient);
  private baseUrl = 'http://localhost:3000/clientes';

  funListar(): Observable<any> {
    return this.http.get(this.baseUrl);
  }

  buscarCliente(q: string): Observable<any> {
    return this.http.get(`${this.baseUrl}/buscar`, { params: { q } });
  }

  funGuardar(data: { nombre_completo: string; dni: string; telefono?: string }): Observable<any> {
    return this.http.post(this.baseUrl, data);
  }
}