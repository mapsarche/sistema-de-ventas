import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('clientes')
export class Cliente {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ length: 150 })
  nombre_completo!: string;

  @Column({ length: 30, unique: true })
  dni!: string;

  @Column({ length: 30, nullable: true })
  telefono?: string;
}