# Scalability & Deployment Note

## 1. Architecture
The application is built using a **Modular Monolith** approach, which is the stepping stone to Microservices.
- **Separation of Concerns**: Controllers handle HTTP req/res, Services (implied in logic) handle business rules, and Models handle data access.
- **Stateless Authentication**: We use **JWT (JSON Web Tokens)**. This is crucial for scalability because the server does not need to store session state. This allows us to run multiple instances of the backend behind a Load Balancer (e.g., Nginx, AWS ELB) without "sticky sessions".

## 2. Database Scaling
- **MongoDB**: Used for its flexibility and horizontal scaling capabilities.
- **Sharding**: For very large datasets, we can shard collections (e.g., `Tasks`) across multiple nodes.
- **Indexing**: Fields like `email` and `user` (foreign key) are indexed for O(1) or O(log n) lookups.

## 3. Performance Enhancements (Future)
- **Caching**: We can implement **Redis** to cache the results of expensive queries (e.g., `GET /tasks` for heavy users).
- **Rate Limiting**: To prevent abuse, we should add `express-rate-limit`.
- **CDN**: Serve frontend static assets via a CDN (Cloudflare/AWS CloudFront).

## 4. Deployment Strategy
- **Docker**: The app should be containerized.
  - `Dockerfile` for Backend.
  - `Dockerfile` for Frontend (multi-stage build -> Nginx).
- **CI/CD**: GitHub Actions to run tests and deploy automatically.
- **Environment Management**: Strict separation of Dev/Staging/Prod via `.env` files.

## 5. Security
- **Helmet**: Secures HTTP headers.
- **Bcrypt**: Slow hashing for passwords against rainbow table attacks.
- **Input Validation**: Critical for preventing Injection attacks (NoSQL Injection).
