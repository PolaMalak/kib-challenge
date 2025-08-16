# KIB Movie API

A comprehensive RESTful API for managing movies, ratings, and watchlists built with NestJS, TypeORM, and SQLite. This application integrates with The Movie Database (TMDB) API to provide movie data and implements caching for optimal performance.

## 📑 Table of Contents

- [Project Overview](#-project-overview)
- [Features](#-features)
- [Prerequisites](#-prerequisites)
- [Installation And Running the app](#️-installation-and-running-the-app)
- [API Documentation](#-api-documentation)
- [Testing](#-testing)
- [Database Schema](#️-database-schema)
- [Configuration and Environment Variables](#-configuration-and-environment-variables)
- [Acknowledgements](#-acknowledgements)
- [License](#-license)

## 🎯 Project Overview

This project implements the following:

- **CRUD operations** for movies with search, pagination, and filtering
- **TMDB API integration** for movie data synchronization
- **User rating system** with average rating calculations
- **Watchlist/favorite functionality** for users
- **Genre-based filtering** for movies
- **Caching mechanism** to reduce database calls
- **API documentation** with Swagger
- **Unit tests** with Jest framework
- **Docker support** for easy deployment

## 🚀 Features

### Movie Management

- Create, read, update, and delete movies
- Search movies by title, overview, or other criteria
- Pagination support for large datasets
- Filter by genre, status, or other attributes
- Sync movies from TMDB API

### User Features

- Rate movies (1-10 scale)
- Add movies to watchlist/favorites
- View average ratings for movies
- Personalized movie recommendations

### Technical Features

- SQLite database for data persistence
- In-memory caching for performance optimization
- RESTful API design
- Comprehensive error handling
- Input validation with class-validator
- API documentation with Swagger UI
- Unit and e2e testing
- Docker containerization

## 📋 Prerequisites

- Node.js 18+
- npm or yarn
- Docker (optional, for containerized deployment)
- TMDB API key (free from [TMDB](https://www.themoviedb.org/))

## 🛠️ Installation And Running the app

### Local Development

1. Clone the repository:

```bash
git clone <repository-url>
cd kib-challenge
```

2. Install dependencies:

```bash
npm install
```

3. Create environment file:

```bash
cp .env.example .env
```

4. Configure your environment variables in `.env`:

```env
NODE_ENV=development
PORT=8080
DATABASE_TYPE=sqlite
DATABASE_URL=./data/movies.db
TMDB_API_KEY=your_tmdb_api_key_here
CACHE_TTL=3600
CACHE_MAX_SIZE=1000
ALLOWED_ORIGINS=http://localhost:3000
API_DOCS_USER=admin
API_DOCS_PASS=admin
```

5. Run database migrations:

```bash
npm run migration:run
```

6. Start the application:

```bash
npm run start:dev
```

The application will be available at
`http://localhost:8080`

### Docker Deployment

1. Build and run with Docker Compose:

```bash
docker-compose up --build
```

## 📚 API Documentation

Once the application is running, you can access the interactive API documentation at:

- **Swagger UI**: `http://localhost:8080/api`
- **OpenAPI JSON**: `http://localhost:8080/api-json`

## 🧪 Testing

Run the test suite:

```bash
npm run test
```

## 🗄️ Database Schema

### Movies

- `id` - Unique identifier
- `tmdbId` - TMDB movie ID
- `title` - Movie title
- `overview` - Movie description
- `releaseDate` - Release date
- `posterPath` - Poster image URL
- `backdropPath` - Background image URL
- `originalLanguage` - Original language
- `originalTitle` - Original title
- `popularity` - TMDB popularity score
- `voteAverage` - TMDB average rating
- `voteCount` - TMDB vote count
- `status` - Movie status (POPULAR, NOW_PLAYING, etc.)

### Ratings

- `id` - Unique identifier
- `movieId` - Reference to movie
- `userId` - Reference to user
- `rating` - Rating value (1-10)
- `createdAt` - Creation timestamp

### Watchlists

- `id` - Unique identifier
- `movieId` - Reference to movie
- `userId` - Reference to user
- `createdAt` - Creation timestamp

### Genres

- `id` - Unique identifier
- `name` - Genre name
- `movies` - Associated movies

## 🔧 Configuration and Environment Variables

| Variable          | Description                             | Default                      |
| ----------------- | --------------------------------------- | ---------------------------- |
| `NODE_ENV`        | Environment (development/production)    | development                  |
| `PORT`            | Server port                             | 8080                         |
| `DATABASE_TYPE`   | Database type                           | sqlite                       |
| `DATABASE_URL`    | Database file path                      | ./data/movies.db             |
| `TMDB_API_KEY`    | TMDB API key                            | Required                     |
| `TMDB_BASE_URL`   | TMDB base url                           | https://api.themoviedb.org/3 |
| `CACHE_TTL`       | Cache time-to-live in seconds           | 3600                         |
| `CACHE_MAX_SIZE`  | Maximum cache size                      | 1000                         |
| `JWT_SECRET`      | Secret used in (sign/verify) jwt tokens | secret                       |
| `JWT_EXPIRES_IN`  | Jwt token expiration time               | 1d                           |
| `ALLOWED_ORIGINS` | CORS allowed origins                    | http://localhost:3000        |
| `API_DOCS_USER`   | User to access api docs                 | admin                        |
| `API_DOCS_PASS`   | Password to access api docs             | admin                        |

## 🙏 Acknowledgements

- Built with NestJS, TypeORM, and SQLite
- Integrated with TMDB API (`https://developer.themoviedb.org/docs/getting-started`) for movie data

## 📜 License

This project is licensed under the MIT License. See the [LICENSE](LICENSE) file for more details.
