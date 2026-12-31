# Billing and Sales Backend

Node.js, Express, TypeScript, MongoDB, Mongoose, and Zod API for the Angular billing application.

## Setup

1. Copy `.env.example` to `.env` and configure MongoDB.
2. Install dependencies: `npm install`
3. Start MongoDB locally or use a MongoDB connection URI.
4. Start the API: `npm run dev`

The API runs at `http://localhost:3000` by default and accepts requests from `http://localhost:4200`.

## Scripts

- `npm run dev` - start in watch mode
- `npm run build` - compile TypeScript
- `npm start` - run compiled output
- `npm test` - compile the project

## Main Endpoints

- `GET /health`
- `/api/categories`
- `/api/bills`
- `/api/dashboard/summary`
- `/api/dashboard/sales-trend`
- `/api/dashboard/category-sales`
