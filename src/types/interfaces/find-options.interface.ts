export interface IFindOptions {
  where?: Record<string, string | number>;
  order?: Record<string, string>;
  skip?: number;
  take?: number;
  relations?: string[];
}
