# EcoMart

A multi-vendor e-commerce platform for the Algerian market, with shops, carts, checkout, order management, real-time notifications, and role-based dashboards.

![Main project screenshot](docs/images/main-screen.webp)

## Live Demo
- Demo: [https://ecomart.nexustec.xyz](https://ecomart.nexustec.xyz/)
- Case study: Not published yet
- Status: MVP

## Features
- Multi-vendor shop management and role-based dashboards for clients, vendors, managers, and admins.
- Product catalog, filtering, shopping cart, guest-cart support, and guest-to-user cart merging.
- Multi-vendor checkout with transaction-based inventory updates and separate orders per shop.
- Authentication with access and refresh JWT cookies, role checks, and ownership checks.
- Redis response caching and rate limiting.
- Real-time Socket.io notifications for orders and messages.
- Docker Compose setup for MongoDB, Redis, and the backend API.

## Screenshots

| Screen | Description |
|---|---|
| `docs/images/main-screen.webp` | Main marketplace screen. |
| `docs/images/dashboard.webp` | Vendor or admin dashboard for managing the platform. |
| `docs/images/checkout.webp` | Multi-vendor checkout and shipping flow. |
| `docs/images/product-page.webp` | Product details and purchasing screen. |

> Replace these placeholder paths with final optimized screenshots in WebP format.

## Tech Stack
- Frontend: Next.js 16, React 19, TypeScript, Tailwind CSS, Zustand, Socket.io Client.
- Backend: Node.js 20, Express 5, TypeScript, Mongoose, Zod, JWT, Socket.io.
- Database: MongoDB; Redis for caching and rate limiting.
- Testing: Jest and Supertest with an integration test suite.
- Deployment: Docker, Docker Compose, GitHub Actions, Vercel-ready frontend, VPS-compatible backend.

## Architecture

The Next.js frontend communicates with the Express API through REST and Socket.io. The API uses MongoDB for application data and sessions, Redis for caching and rate limiting, and starts a WebSocket server for real-time events.

```mermaid
flowchart LR
    Browser[Next.js Frontend] -->|REST| API[Express API]
    Browser <-->|WebSocket| Socket[Socket.io]
    API --> Mongo[(MongoDB)]
    API --> Redis[(Redis)]
    API --> Socket
```

## Getting Started

### Requirements
- Node.js 20 or newer.
- npm.
- MongoDB and Redis.
- Docker and Docker Compose are recommended for a local infrastructure setup.

### Installation

#### Docker Setup
1. Clone the repository:
   ```bash
   git clone https://github.com/hocineBouhalab/E-commerce-SaaS.git
   cd E-commerce-SaaS
   ```
2. Create the required environment variables in a local `.env` file at the repository root.
3. Start MongoDB, Redis, and the backend:
   ```bash
   docker compose up --build
   ```
4. Open the backend health check at `http://localhost:5000/health`.
5. Inside Docker, connect to Redis with `redis://redis:6379`; `localhost` inside
   the backend container refers to that container, not the Redis service. Rebuild
   the backend image after changing backend code:
   ```bash
   docker compose up -d --build backend
   ```
   Backend logs are written to the container console and can be viewed with
   `docker compose logs -f backend`.

#### Manual Setup
1. Clone the repository.
2. Install backend dependencies:
   ```bash
   cd backend
   npm install
   cp .env.example .env
   npm run dev
   ```
3. In another terminal, install frontend dependencies:
   ```bash
   cd frontend
   npm install
   cp .env.example .env.local
   npm run dev
   ```
4. Start MongoDB and Redis locally or update the environment variables to use remote instances.
5. Open `http://localhost:3000`.

### Environment Variables

#### Backend
| Variable | Description | Example |
|---|---|---|
| `PORT` | Backend listening port | `5000` |
| `NODE_ENV` | Runtime environment | `development` |
| `FRONTEND_URL` | Allowed frontend origin | `http://localhost:3000` |
| `MONGO_URI` | MongoDB connection string | `mongodb://localhost:27017/ecomProject` |
| `REDIS_URL` | Redis connection string | `redis://localhost:6379` |
| `SESSION_SECRET` | Secret used to sign session data | `replace-with-a-long-random-value` |
| `JWT_SECRET` | Access-token signing secret | `replace-with-a-random-value` |
| `JWT_REFRESH_SECRET` | Refresh-token signing secret | `replace-with-another-random-value` |
| `JWT_EXPIRES_IN` | Access-token lifetime | `15m` |
| `JWT_REFRESH_EXPIRES_IN` | Refresh-token lifetime | `7d` |

#### Frontend
| Variable | Description | Example |
|---|---|---|
| `NEXT_PUBLIC_API_BASE_URL` | Express API base URL | `http://localhost:5000/api/v1` |
| `NEXT_PUBLIC_SOCKET_URL` | Socket.io server URL | `http://localhost:5000` |
| `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name | `your-cloud-name` |
| `NEXT_PUBLIC_CLOUDINARY_PRESET_NAME` | Unsigned Cloudinary upload preset | `your-upload-preset` |

## Project Structure

```text
.
├── backend/
│   ├── src/
│   │   ├── controllers/       # Request handlers and business operations
│   │   ├── middlewares/       # Authentication, validation, caching, and errors
│   │   ├── models/            # Mongoose schemas
│   │   ├── routes/            # Express API routes
│   │   ├── utils/             # Redis, logging, WebSockets, and helpers
│   │   └── validations/       # Zod request schemas
│   ├── tests/                 # Jest and Supertest integration tests
│   └── Dockerfile
├── frontend/
│   └── src/
│       ├── app/               # Next.js App Router pages
│       ├── components/        # Shared and feature components
│       ├── hooks/             # React hooks
│       ├── services/          # API-facing services
│       └── stores/            # Zustand state stores
├── docs/                      # Screenshots and portfolio assets
└── docker-compose.yml         # MongoDB, Redis, and backend services
```

## Available Scripts

### Backend
| Command | Description |
|---|---|
| `npm run dev` | Start the backend with automatic TypeScript restarts. |
| `npm run build` | Compile TypeScript into `dist/`. |
| `npm start` | Run the compiled backend server. |
| `npm test` | Run Jest and Supertest integration tests. |
| `npm run seed` | Run the database seed script. |

### Frontend
| Command | Description |
|---|---|
| `npm run dev` | Start the Next.js development server. |
| `npm run build` | Create a production frontend build. |
| `npm start` | Serve the production build. |
| `npm run lint` | Run ESLint checks. |

## Testing

The integration test suite covers server health, validation failures, anonymous carts, vendor defaults, payment-method restrictions, and multi-shop checkout behavior.

Run backend tests locally against a MongoDB replica set:

```bash
cd backend
npm test
```

The GitHub Actions workflow also checks backend TypeScript, runs the integration tests with MongoDB, builds the frontend, and builds the backend Docker image.

## Known Limitations
- Public registration currently accepts a role from the request body; privileged role assignment should be restricted server-side.
- Card checkout is marked as in progress and no CIB/SATIM payment gateway is integrated.
- The checkout UI includes a list of 69 wilayas, but the backend currently validates that the submitted value is non-empty.
- Guest-cart merging is best-effort and is not one transaction when both carts already exist.
- Redis reconnects after connection failures. Cache reads fall back to the database, and Redis rate-limit store errors allow the request through.
- Refresh-token revocation and refresh-token/password-change invalidation still need hardening.

## Roadmap
- Restrict registration role assignment and strengthen refresh-token revocation.
- Integrate a supported Algerian payment gateway.
- Add server-side wilaya, baladiya, and shipping-rate validation.
- Improve cache invalidation after product, order, and shop updates.
- Add end-to-end tests for customer, vendor, manager, and admin flows.
- Add production deployment documentation and monitoring.

## Author
- Name: Hocine Bouhalab
- GitHub: [https://github.com/hocineBouhalab](https://github.com/hocineBouhalab)
- Repository: [https://github.com/hocineBouhalab/E-commerce-SaaS](https://github.com/hocineBouhalab/E-commerce-SaaS)
