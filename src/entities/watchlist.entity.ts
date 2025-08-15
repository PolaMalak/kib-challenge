import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  Index,
} from 'typeorm';
import { Movie } from './movie.entity';
import { User } from './user.entity';
import { EWatchlistStatus } from '../types/enums/watchlist-status.enum';

@Entity('watchlists')
export class Watchlist {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Index()
  @Column()
  userId: string;

  @Index()
  @Column({
    type: 'text',
    default: EWatchlistStatus.WANT_TO_WATCH,
  })
  status: EWatchlistStatus;

  @Column({ type: 'text', nullable: true })
  notes: string;

  @Column({ type: 'integer', default: 0 })
  personalRating: number;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @ManyToOne(() => Movie, (movie) => movie.watchlists)
  movie: Movie;

  @ManyToOne(() => User, (user) => user.watchlists)
  user: User;
}
