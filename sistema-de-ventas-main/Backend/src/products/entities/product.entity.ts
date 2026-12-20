import { Column, Entity, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Category } from '../../category/entities/category.entity';

@Entity('products')
export class Product {
  @PrimaryGeneratedColumn()
  id ?: number;

  @Column()
  nombre?: string;

  @Column({ nullable: true })
  descripcion?: string;

  @Column('decimal', { precision: 10, scale: 2 })
  precio?: number;

  @Column({ default: 0 })
  stock?: number;

  @Column({ nullable: true })
  image?: string;

  @ManyToOne(() => Category, { eager: true })
  category?: Category;
}