import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';
import { Order } from '../../orders/entities/order.entity';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column()
  nombre!: string;

  @Column()
  apellido!: string;

  @Column({ unique: true })
  email!: string;

  @Column()
  password!: string;

  @Column()
  rol!: string;

  @Column({ type: 'varchar', nullable: true })
  resetCode?: string | null;

  @Column({ type: 'timestamp', nullable: true })
  resetCodeExpires?: Date | null;

  @Column({ type: 'varchar', nullable: true })
  pendingNombre?: string | null;

  @Column({ type: 'varchar', nullable: true })
  pendingApellido?: string | null;

  @Column({ type: 'varchar', nullable: true })
  pendingPassword?: string | null;

  @Column({ type: 'varchar', nullable: true })
  pendingRol?: string | null;

  @Column({ type: 'varchar', nullable: true })
  verifyCode?: string | null;

  @Column({ type: 'timestamp', nullable: true })
  verifyCodeExpires?: Date | null;

  @OneToMany(() => Order, (order) => order.user)
  orders!: Order[];
}