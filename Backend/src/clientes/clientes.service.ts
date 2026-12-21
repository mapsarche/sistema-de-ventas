import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Like, Repository } from 'typeorm';
import { Cliente } from './cliente.entity';
import { CreateClienteDto } from './dto/create-cliente.dto';

@Injectable()
export class ClientesService {
  constructor(
    @InjectRepository(Cliente)
    private readonly clienteRepo: Repository<Cliente>,
  ) {}

  findAll() {
    return this.clienteRepo.find({ order: { id: 'DESC' } });
  }

  buscar(q: string) {
    const term = `%${q.trim()}%`;
    return this.clienteRepo.find({
      where: [{ dni: Like(term) }, { nombre_completo: Like(term) }],
      order: { id: 'DESC' },
    });
  }

  async create(data: CreateClienteDto) {
    const existente = await this.clienteRepo.findOneBy({ dni: data.dni.trim() });
    if (existente) return existente;
    const entity = this.clienteRepo.create({
      nombre_completo: data.nombre_completo.trim(),
      dni: data.dni.trim(),
      telefono: data.telefono?.trim() || '-',
    });
    return this.clienteRepo.save(entity);
  }
}