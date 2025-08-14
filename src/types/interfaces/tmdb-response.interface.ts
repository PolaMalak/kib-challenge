export interface ITmdbResponse {
  page: number;
  results: ITmdbMovie[];
  total_pages: number;
  total_results: number;
}

export interface ITmdbMovie {
  id: number;
  title: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  vote_average: number;
  vote_count: number;
  release_date: string;
  original_language: string;
  adult: boolean;
  genre_ids: number[];
}

export interface ITmdbGenre {
  id: number;
  name: string;
}
