import { MigrationInterface, QueryRunner } from 'typeorm';

export class Migration1755297966840 implements MigrationInterface {
  name = 'Migration1755297966840';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "genres" ("id" varchar PRIMARY KEY NOT NULL, "tmdbId" integer NOT NULL, "name" varchar NOT NULL, "description" varchar, "movieIds" text, "createdAt" datetime NOT NULL DEFAULT (datetime('now')), "updatedAt" datetime NOT NULL DEFAULT (datetime('now')), CONSTRAINT "UQ_f011e0dcbc9df06a53c4917f59d" UNIQUE ("tmdbId"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_f011e0dcbc9df06a53c4917f59" ON "genres" ("tmdbId") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_f105f8230a83b86a346427de94" ON "genres" ("name") `,
    );
    await queryRunner.query(
      `CREATE TABLE "users" ("id" varchar PRIMARY KEY NOT NULL, "email" varchar NOT NULL, "password" varchar NOT NULL, "username" varchar, "firstName" varchar, "lastName" varchar, "role" varchar CHECK( "role" IN ('user','admin') ) NOT NULL DEFAULT ('user'), "isActive" boolean NOT NULL DEFAULT (1), "createdAt" datetime NOT NULL DEFAULT (datetime('now')), "updatedAt" datetime NOT NULL DEFAULT (datetime('now')), CONSTRAINT "UQ_97672ac88f789774dd47f7c8be3" UNIQUE ("email"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_97672ac88f789774dd47f7c8be" ON "users" ("email") `,
    );
    await queryRunner.query(
      `CREATE TABLE "ratings" ("id" varchar PRIMARY KEY NOT NULL, "value" integer NOT NULL, "source" text NOT NULL, "userId" varchar, "comment" varchar, "createdAt" datetime NOT NULL DEFAULT (datetime('now')), "movieId" varchar)`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_c105c42bf5032e509533aaa0ad" ON "ratings" ("value") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_c72a655ae4b89dc4e374e15929" ON "ratings" ("source") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_4d0b0e3a4c4af854d225154ba4" ON "ratings" ("userId") `,
    );
    await queryRunner.query(
      `CREATE TABLE "movies" ("id" varchar PRIMARY KEY NOT NULL, "tmdbId" integer NOT NULL, "title" varchar NOT NULL, "overview" varchar, "posterPath" varchar, "backdropPath" varchar, "rating" decimal(3,1), "voteCount" integer, "releaseDate" date, "originalLanguage" text, "adult" boolean NOT NULL DEFAULT (0), "genreIds" text, "status" text NOT NULL DEFAULT ('popular'), "isSynced" boolean NOT NULL DEFAULT (0), "createdAt" datetime NOT NULL DEFAULT (datetime('now')), "updatedAt" datetime NOT NULL DEFAULT (datetime('now')), "genresId" varchar, CONSTRAINT "UQ_e9d4a90d2d6a56fd9f9300c9370" UNIQUE ("tmdbId"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_e9d4a90d2d6a56fd9f9300c937" ON "movies" ("tmdbId") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_761000fb255097da07de759f45" ON "movies" ("rating") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_1e96dd023434586b22c3c1d1cd" ON "movies" ("releaseDate") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_3f13ae7758853c8e398278ee14" ON "movies" ("status") `,
    );
    await queryRunner.query(
      `CREATE TABLE "watchlists" ("id" varchar PRIMARY KEY NOT NULL, "userId" varchar NOT NULL, "status" text NOT NULL DEFAULT ('want_to_watch'), "notes" text, "personalRating" integer NOT NULL DEFAULT (0), "createdAt" datetime NOT NULL DEFAULT (datetime('now')), "updatedAt" datetime NOT NULL DEFAULT (datetime('now')), "movieId" varchar)`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_4ee2b11c974ca3f516a391e154" ON "watchlists" ("userId") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_ddb589e0287327f8fc5a1643f1" ON "watchlists" ("status") `,
    );
    await queryRunner.query(`DROP INDEX "IDX_c105c42bf5032e509533aaa0ad"`);
    await queryRunner.query(`DROP INDEX "IDX_c72a655ae4b89dc4e374e15929"`);
    await queryRunner.query(`DROP INDEX "IDX_4d0b0e3a4c4af854d225154ba4"`);
    await queryRunner.query(
      `CREATE TABLE "temporary_ratings" ("id" varchar PRIMARY KEY NOT NULL, "value" integer NOT NULL, "source" text NOT NULL, "userId" varchar, "comment" varchar, "createdAt" datetime NOT NULL DEFAULT (datetime('now')), "movieId" varchar, CONSTRAINT "FK_c10d219b6360c74a9f2186b76df" FOREIGN KEY ("movieId") REFERENCES "movies" ("id") ON DELETE NO ACTION ON UPDATE NO ACTION, CONSTRAINT "FK_4d0b0e3a4c4af854d225154ba40" FOREIGN KEY ("userId") REFERENCES "users" ("id") ON DELETE NO ACTION ON UPDATE NO ACTION)`,
    );
    await queryRunner.query(
      `INSERT INTO "temporary_ratings"("id", "value", "source", "userId", "comment", "createdAt", "movieId") SELECT "id", "value", "source", "userId", "comment", "createdAt", "movieId" FROM "ratings"`,
    );
    await queryRunner.query(`DROP TABLE "ratings"`);
    await queryRunner.query(
      `ALTER TABLE "temporary_ratings" RENAME TO "ratings"`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_c105c42bf5032e509533aaa0ad" ON "ratings" ("value") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_c72a655ae4b89dc4e374e15929" ON "ratings" ("source") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_4d0b0e3a4c4af854d225154ba4" ON "ratings" ("userId") `,
    );
    await queryRunner.query(`DROP INDEX "IDX_e9d4a90d2d6a56fd9f9300c937"`);
    await queryRunner.query(`DROP INDEX "IDX_761000fb255097da07de759f45"`);
    await queryRunner.query(`DROP INDEX "IDX_1e96dd023434586b22c3c1d1cd"`);
    await queryRunner.query(`DROP INDEX "IDX_3f13ae7758853c8e398278ee14"`);
    await queryRunner.query(
      `CREATE TABLE "temporary_movies" ("id" varchar PRIMARY KEY NOT NULL, "tmdbId" integer NOT NULL, "title" varchar NOT NULL, "overview" varchar, "posterPath" varchar, "backdropPath" varchar, "rating" decimal(3,1), "voteCount" integer, "releaseDate" date, "originalLanguage" text, "adult" boolean NOT NULL DEFAULT (0), "genreIds" text, "status" text NOT NULL DEFAULT ('popular'), "isSynced" boolean NOT NULL DEFAULT (0), "createdAt" datetime NOT NULL DEFAULT (datetime('now')), "updatedAt" datetime NOT NULL DEFAULT (datetime('now')), "genresId" varchar, CONSTRAINT "UQ_e9d4a90d2d6a56fd9f9300c9370" UNIQUE ("tmdbId"), CONSTRAINT "FK_1985156f9261bfcd8f792822e29" FOREIGN KEY ("genresId") REFERENCES "genres" ("id") ON DELETE NO ACTION ON UPDATE NO ACTION)`,
    );
    await queryRunner.query(
      `INSERT INTO "temporary_movies"("id", "tmdbId", "title", "overview", "posterPath", "backdropPath", "rating", "voteCount", "releaseDate", "originalLanguage", "adult", "genreIds", "status", "isSynced", "createdAt", "updatedAt", "genresId") SELECT "id", "tmdbId", "title", "overview", "posterPath", "backdropPath", "rating", "voteCount", "releaseDate", "originalLanguage", "adult", "genreIds", "status", "isSynced", "createdAt", "updatedAt", "genresId" FROM "movies"`,
    );
    await queryRunner.query(`DROP TABLE "movies"`);
    await queryRunner.query(
      `ALTER TABLE "temporary_movies" RENAME TO "movies"`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_e9d4a90d2d6a56fd9f9300c937" ON "movies" ("tmdbId") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_761000fb255097da07de759f45" ON "movies" ("rating") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_1e96dd023434586b22c3c1d1cd" ON "movies" ("releaseDate") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_3f13ae7758853c8e398278ee14" ON "movies" ("status") `,
    );
    await queryRunner.query(`DROP INDEX "IDX_4ee2b11c974ca3f516a391e154"`);
    await queryRunner.query(`DROP INDEX "IDX_ddb589e0287327f8fc5a1643f1"`);
    await queryRunner.query(
      `CREATE TABLE "temporary_watchlists" ("id" varchar PRIMARY KEY NOT NULL, "userId" varchar NOT NULL, "status" text NOT NULL DEFAULT ('want_to_watch'), "notes" text, "personalRating" integer NOT NULL DEFAULT (0), "createdAt" datetime NOT NULL DEFAULT (datetime('now')), "updatedAt" datetime NOT NULL DEFAULT (datetime('now')), "movieId" varchar, CONSTRAINT "FK_7c42bdd7ae0b79b682270ab4089" FOREIGN KEY ("movieId") REFERENCES "movies" ("id") ON DELETE NO ACTION ON UPDATE NO ACTION, CONSTRAINT "FK_4ee2b11c974ca3f516a391e1543" FOREIGN KEY ("userId") REFERENCES "users" ("id") ON DELETE NO ACTION ON UPDATE NO ACTION)`,
    );
    await queryRunner.query(
      `INSERT INTO "temporary_watchlists"("id", "userId", "status", "notes", "personalRating", "createdAt", "updatedAt", "movieId") SELECT "id", "userId", "status", "notes", "personalRating", "createdAt", "updatedAt", "movieId" FROM "watchlists"`,
    );
    await queryRunner.query(`DROP TABLE "watchlists"`);
    await queryRunner.query(
      `ALTER TABLE "temporary_watchlists" RENAME TO "watchlists"`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_4ee2b11c974ca3f516a391e154" ON "watchlists" ("userId") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_ddb589e0287327f8fc5a1643f1" ON "watchlists" ("status") `,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX "IDX_ddb589e0287327f8fc5a1643f1"`);
    await queryRunner.query(`DROP INDEX "IDX_4ee2b11c974ca3f516a391e154"`);
    await queryRunner.query(
      `ALTER TABLE "watchlists" RENAME TO "temporary_watchlists"`,
    );
    await queryRunner.query(
      `CREATE TABLE "watchlists" ("id" varchar PRIMARY KEY NOT NULL, "userId" varchar NOT NULL, "status" text NOT NULL DEFAULT ('want_to_watch'), "notes" text, "personalRating" integer NOT NULL DEFAULT (0), "createdAt" datetime NOT NULL DEFAULT (datetime('now')), "updatedAt" datetime NOT NULL DEFAULT (datetime('now')), "movieId" varchar)`,
    );
    await queryRunner.query(
      `INSERT INTO "watchlists"("id", "userId", "status", "notes", "personalRating", "createdAt", "updatedAt", "movieId") SELECT "id", "userId", "status", "notes", "personalRating", "createdAt", "updatedAt", "movieId" FROM "temporary_watchlists"`,
    );
    await queryRunner.query(`DROP TABLE "temporary_watchlists"`);
    await queryRunner.query(
      `CREATE INDEX "IDX_ddb589e0287327f8fc5a1643f1" ON "watchlists" ("status") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_4ee2b11c974ca3f516a391e154" ON "watchlists" ("userId") `,
    );
    await queryRunner.query(`DROP INDEX "IDX_3f13ae7758853c8e398278ee14"`);
    await queryRunner.query(`DROP INDEX "IDX_1e96dd023434586b22c3c1d1cd"`);
    await queryRunner.query(`DROP INDEX "IDX_761000fb255097da07de759f45"`);
    await queryRunner.query(`DROP INDEX "IDX_e9d4a90d2d6a56fd9f9300c937"`);
    await queryRunner.query(
      `ALTER TABLE "movies" RENAME TO "temporary_movies"`,
    );
    await queryRunner.query(
      `CREATE TABLE "movies" ("id" varchar PRIMARY KEY NOT NULL, "tmdbId" integer NOT NULL, "title" varchar NOT NULL, "overview" varchar, "posterPath" varchar, "backdropPath" varchar, "rating" decimal(3,1), "voteCount" integer, "releaseDate" date, "originalLanguage" text, "adult" boolean NOT NULL DEFAULT (0), "genreIds" text, "status" text NOT NULL DEFAULT ('popular'), "isSynced" boolean NOT NULL DEFAULT (0), "createdAt" datetime NOT NULL DEFAULT (datetime('now')), "updatedAt" datetime NOT NULL DEFAULT (datetime('now')), "genresId" varchar, CONSTRAINT "UQ_e9d4a90d2d6a56fd9f9300c9370" UNIQUE ("tmdbId"))`,
    );
    await queryRunner.query(
      `INSERT INTO "movies"("id", "tmdbId", "title", "overview", "posterPath", "backdropPath", "rating", "voteCount", "releaseDate", "originalLanguage", "adult", "genreIds", "status", "isSynced", "createdAt", "updatedAt", "genresId") SELECT "id", "tmdbId", "title", "overview", "posterPath", "backdropPath", "rating", "voteCount", "releaseDate", "originalLanguage", "adult", "genreIds", "status", "isSynced", "createdAt", "updatedAt", "genresId" FROM "temporary_movies"`,
    );
    await queryRunner.query(`DROP TABLE "temporary_movies"`);
    await queryRunner.query(
      `CREATE INDEX "IDX_3f13ae7758853c8e398278ee14" ON "movies" ("status") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_1e96dd023434586b22c3c1d1cd" ON "movies" ("releaseDate") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_761000fb255097da07de759f45" ON "movies" ("rating") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_e9d4a90d2d6a56fd9f9300c937" ON "movies" ("tmdbId") `,
    );
    await queryRunner.query(`DROP INDEX "IDX_4d0b0e3a4c4af854d225154ba4"`);
    await queryRunner.query(`DROP INDEX "IDX_c72a655ae4b89dc4e374e15929"`);
    await queryRunner.query(`DROP INDEX "IDX_c105c42bf5032e509533aaa0ad"`);
    await queryRunner.query(
      `ALTER TABLE "ratings" RENAME TO "temporary_ratings"`,
    );
    await queryRunner.query(
      `CREATE TABLE "ratings" ("id" varchar PRIMARY KEY NOT NULL, "value" integer NOT NULL, "source" text NOT NULL, "userId" varchar, "comment" varchar, "createdAt" datetime NOT NULL DEFAULT (datetime('now')), "movieId" varchar)`,
    );
    await queryRunner.query(
      `INSERT INTO "ratings"("id", "value", "source", "userId", "comment", "createdAt", "movieId") SELECT "id", "value", "source", "userId", "comment", "createdAt", "movieId" FROM "temporary_ratings"`,
    );
    await queryRunner.query(`DROP TABLE "temporary_ratings"`);
    await queryRunner.query(
      `CREATE INDEX "IDX_4d0b0e3a4c4af854d225154ba4" ON "ratings" ("userId") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_c72a655ae4b89dc4e374e15929" ON "ratings" ("source") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_c105c42bf5032e509533aaa0ad" ON "ratings" ("value") `,
    );
    await queryRunner.query(`DROP INDEX "IDX_ddb589e0287327f8fc5a1643f1"`);
    await queryRunner.query(`DROP INDEX "IDX_4ee2b11c974ca3f516a391e154"`);
    await queryRunner.query(`DROP TABLE "watchlists"`);
    await queryRunner.query(`DROP INDEX "IDX_3f13ae7758853c8e398278ee14"`);
    await queryRunner.query(`DROP INDEX "IDX_1e96dd023434586b22c3c1d1cd"`);
    await queryRunner.query(`DROP INDEX "IDX_761000fb255097da07de759f45"`);
    await queryRunner.query(`DROP INDEX "IDX_e9d4a90d2d6a56fd9f9300c937"`);
    await queryRunner.query(`DROP TABLE "movies"`);
    await queryRunner.query(`DROP INDEX "IDX_4d0b0e3a4c4af854d225154ba4"`);
    await queryRunner.query(`DROP INDEX "IDX_c72a655ae4b89dc4e374e15929"`);
    await queryRunner.query(`DROP INDEX "IDX_c105c42bf5032e509533aaa0ad"`);
    await queryRunner.query(`DROP TABLE "ratings"`);
    await queryRunner.query(`DROP INDEX "IDX_97672ac88f789774dd47f7c8be"`);
    await queryRunner.query(`DROP TABLE "users"`);
    await queryRunner.query(`DROP INDEX "IDX_f105f8230a83b86a346427de94"`);
    await queryRunner.query(`DROP INDEX "IDX_f011e0dcbc9df06a53c4917f59"`);
    await queryRunner.query(`DROP TABLE "genres"`);
  }
}
