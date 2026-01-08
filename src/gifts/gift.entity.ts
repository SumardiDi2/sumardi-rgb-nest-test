import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  Index,
} from 'typeorm';

@Entity()
export class Gift {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @Column('text', { nullable: true })
  description: string;

  @Column('int')
  stock: number;

  @Index()
  @Column('int')
  points: number;

  @Column('float', { default: 0 })
  ratingSum: number;

  @Column('int', { default: 0 })
  reviewCount: number;

  @Index()
  @CreateDateColumn()
  createdAt: Date;
}
