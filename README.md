# URL Shortener

A backend URL shortening service built with Node.js, Express, MongoDB and Redis. It creates short links, redirects visitors, counts clicks, and uses a Redis cache to speed up redirects.

**Live demo:** https://url-shortener-8vb6.onrender.com

> The app runs on a free Render instance, so the first request after a period of inactivity can take about 50 seconds while it wakes up.

## Features

- Create a short link from a long URL (with URL validation)
- Redirect from the short code to the original URL
- Click counting with an atomic MongoDB update (`$inc`), so concurrent clicks are not lost
- Stats endpoint returning total clicks for a link
- Redis cache for redirects using the cache-aside pattern (1 hour TTL)
- If Redis is unavailable, redirects still work through MongoDB
- Duplicate long URLs return the existing short link
- Deployed on Render with configuration through environment variables

## Tech Stack

| Layer | Technology |
|---|---|
| Runtime / framework | Node.js, Express |
| Database | MongoDB Atlas (Mongoose) |
| Cache | Redis (Upstash) |
| Deployment | Render |
| Other | shortid, valid-url, config, nodemon |

## How It Works

1. `POST /api/url/shorten` validates the URL, generates a short code, saves it in MongoDB and returns the short link.
2. `GET /:code` first looks the code up in Redis.
   - **Cache hit:** redirect immediately, and increase the click count in MongoDB.
   - **Cache miss:** read from MongoDB, increase the click count, store the URL in Redis for 1 hour, then redirect.
3. `GET /api/url/stats/:code` returns the click count for a link.

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/url/shorten` | Create a short URL. Body: `{ "longUrl": "https://example.com" }` |
| GET | `/:code` | Redirect to the original URL and count a click |
| GET | `/api/url/stats/:code` | Get the click count and details of a link |

### Example

Request:

```http
POST /api/url/shorten
Content-Type: application/json

{ "longUrl": "https://www.wikipedia.org" }
```

Response:

```json
{
  "urlCode": "abc123XYZ",
  "longUrl": "https://www.wikipedia.org",
  "shortUrl": "https://url-shortener-8vb6.onrender.com/abc123XYZ",
  "clicks": 0
}
```

## Run Locally

1. Clone the repository and install the packages:

   ```bash
   git clone https://github.com/Manaswi-in/url-shortener.git
   cd url-shortener
   npm install
   ```

2. Copy `config/default.example.json` to `config/default.json` and fill in your values:

   ```json
   {
     "mongoURI": "your MongoDB Atlas connection string",
     "baseUrl": "http://localhost:5000",
     "redisURL": "your Redis connection URL"
   }
   ```

3. Start the server:

   ```bash
   npm run dev
   ```

The server starts on `http://localhost:5000`.

## Environment Variables (deployment)

| Variable | Purpose |
|---|---|
| `MONGO_URI` | MongoDB connection string |
| `REDIS_URL` | Redis connection URL |
| `BASE_URL` | Public address used to build short links |
| `PORT` | Provided by the hosting platform |

## Design Decisions

- **Cache-aside:** the app checks Redis first and only goes to MongoDB on a miss, which reduces database reads for popular links.
- **Atomic click counting:** `$inc` updates the counter inside MongoDB instead of reading, adding and saving, which avoids lost updates when two visitors click at once.
- **Cache is optional:** a Redis failure is caught and logged, and the redirect falls back to MongoDB.
- **Secrets stay out of the repo:** real credentials live in a private config file that is git-ignored, and in environment variables on the server.

## Future Improvements

- JWT authentication so each user manages their own links
- Rate limiting
- Link expiry and custom aliases
- Per-click analytics (timestamp, referrer)
- Tests and Docker setup

## Acknowledgements

The base version (shortening and redirecting) follows a Node.js, Express and MongoDB tutorial by Traversy Media. Click counting, the stats endpoint, Redis caching, environment-based configuration and the deployment were added on top of it.

## Author

Manaswi K A, [GitHub](https://github.com/Manaswi-in)