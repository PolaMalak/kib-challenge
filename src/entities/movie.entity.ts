import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  OneToMany,
  Index,
} from 'typeorm';
import { Genre } from './genre.entity';
import { Rating } from './rating.entity';
import { Watchlist } from './watchlist.entity';
import { EMovieStatus } from '../types/enums/movie-status.enum';

@Entity('movies')
export class Movie {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  @Index()
  tmdbId: number;

  @Column()
  title: string;

  @Column({ nullable: true })
  overview: string;

  @Column({ nullable: true })
  posterPath: string;

  @Column({ nullable: true })
  backdropPath: string;

  @Index()
  @Column({ type: 'decimal', precision: 3, scale: 1, nullable: true })
  rating: number;

  @Column({ type: 'integer', nullable: true })
  voteCount: number;

  @Index()
  @Column({ type: 'date', nullable: true })
  releaseDate: Date;

  @Column({ type: 'text', nullable: true })
  originalLanguage: string;

  @Column({ type: 'boolean', default: false })
  adult: boolean;

  @Column({ type: 'simple-array', nullable: true })
  genreIds: number[];

  @Index()
  @Column({ type: 'text', default: EMovieStatus.POPULAR })
  status: EMovieStatus;

  @Column({ type: 'boolean', default: false })
  isSynced: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @ManyToOne(() => Genre, (genre) => genre.movies, { eager: true })
  genres: Genre[];

  @OneToMany(() => Rating, (rating) => rating.movie)
  ratings: Rating[];

  @OneToMany(() => Watchlist, (watchlist) => watchlist.movie)
  watchlists: Watchlist[];
}
