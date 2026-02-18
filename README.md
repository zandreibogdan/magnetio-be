# Magnetio Backend

Personalized magnet e-commerce API built with NestJS + oRPC + Prisma.

## Tech Stack

- **NestJS** — Application framework
- **oRPC** — Type-safe API layer (contract-first)
- **Prisma** — Database ORM (PostgreSQL)
- **Sharp** — Image processing for print-ready conversion
- **Zod** — Schema validation

## Getting Started

### Prerequisites

- Node.js 22+
- PostgreSQL running locally
- npm

### Setup

```bash
# Install dependencies
npm install

# Generate Prisma client
npx prisma generate

# Run database migrations
npx prisma migrate dev --name init

# Start development server
npm run start:dev
```

### Environment Variables

Copy `.env` and adjust as needed:

```
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/magnetio?schema=public"
PORT=3000
UPLOAD_DIR="./uploads"
```

## API Endpoints (oRPC Contracts)

### Products

- `GET /products` — List products (filter by `active`, `shape`)
- `GET /products/{id}` — Get product by ID
- `POST /products` — Create a new magnet product

### Designs

- `POST /designs/upload` — Upload a design file (image)
- `GET /designs/{id}` — Get design file metadata
- `POST /designs/{id}/process` — Process design into print-ready file (set DPI, resize)

### Orders

- `POST /orders` — Create an order with items (product + design pairs)
- `GET /orders/{id}` — Get order by ID
- `GET /orders` — List orders (filter by `status`)
- `PATCH /orders/{id}/status` — Update order status

## Project Structure

```
src/
├── contracts/       # oRPC contract definitions & Zod schemas
├── prisma/          # Prisma service & module
├── storage/         # Local file storage service
├── processing/      # Image processing (Sharp) service
├── product/         # Product controller (oRPC)
├── design/          # Design upload & processing controller (oRPC)
├── order/           # Order controller (oRPC)
├── app.module.ts    # Root module with oRPC config
└── main.ts          # Bootstrap
```
