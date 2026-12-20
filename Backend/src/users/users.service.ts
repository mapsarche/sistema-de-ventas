import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './entities/user.entity';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
  ) {}

  async create(userData: Partial<User>) {
    if (userData.email) {
      const existing = await this.findByEmail(userData.email);
      if (existing) {
        throw new BadRequestException('El correo ya está registrado');
      }
    }

    const user = this.usersRepository.create({
      ...userData,
      rol: userData.rol || 'usuario',
    });

    const saved = await this.usersRepository.save(user);
    const { password, ...safeUser } = saved;
    return safeUser;
  }

  findAll() {
    return this.usersRepository.find({
      select: ['id', 'nombre', 'apellido', 'email', 'rol'],
    });
  }

  findByEmail(email: string) {
    return this.usersRepository.findOne({
      where: { email },
    });
  }

  async findById(id: number) {
    const user = await this.usersRepository.findOne({
      where: { id },
    });
    if (!user) {
      throw new NotFoundException('Usuario no encontrado');
    }
    return user;
  }

  async update(id: number, userData: Partial<User>) {
    await this.findById(id);
    await this.usersRepository.update(id, userData);
    const updated = await this.findById(id);
    const { password, ...safeUser } = updated;
    return safeUser;
  }

  async remove(id: number) {
    await this.findById(id);
    try {
      await this.usersRepository.delete(id);
      return { message: 'Usuario eliminado correctamente' };
    } catch {
      throw new BadRequestException(
        'No se puede eliminar el usuario porque tiene órdenes o registros asociados',
      );
    }
  }
}