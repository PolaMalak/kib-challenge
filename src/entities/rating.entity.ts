import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  Index,
} from 'typeorm';
import { Movie } from './movie.entity';
import { User } from './user.entity';
import { ERatingSource } from '../types/enums/rating-source.enum';

@Entity('ratings')
export class Rating {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  @Index()
  value: number;

  @Index()
  @Column({ type: 'text' })
  source: ERatingSource;

  @Index()
  @Column({ nullable: true })
  userId: string;

  @Column({ nullable: true })
  comment: string;

  @CreateDateColumn()
  createdAt: Date;

  @ManyToOne(() => Movie, (movie) => movie.ratings)
  movie: Movie;

  @ManyToOne(() => User, (user) => user.ratings)
  user: User;
}
