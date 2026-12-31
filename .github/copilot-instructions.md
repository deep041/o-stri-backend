# AI Coding Instructions - Node.js Backend (Billing & Sales API)

## 1. Project Overview
RESTful backend API for the Angular Billing & Sales application. Manages product/service categories, stores customer bills with item-level and bill-level discounts, and serves aggregated analytics for the dashboard.

## 2. Tech Stack & Architecture
- **Runtime:** Node.js (v20+ LTS)
- **Framework:** Express.js
- **Language:** TypeScript (preferred) or modern ES Modules JavaScript
- **Database:** MongoDB (with Mongoose) — *or PostgreSQL with Prisma if SQL is preferred. Default examples assume MongoDB/Mongoose.*
- **Validation:** Zod (or Joi) for request payload validation.
- **CORS:** Enabled for the Angular frontend origin (`http://localhost:4200` in dev).
- **Environment:** `dotenv` for configuration (`PORT`, `MONGO_URI`, `CORS_ORIGIN`).

## 3. Data Models / Schemas

### A. Category
```typescript
{
  name: string;          // required, unique, trimmed
  defaultPrice?: number; // optional, >= 0
  description?: string;  // optional
  isActive: boolean;     // default: true
  createdAt: Date;
  updatedAt: Date;
}
```

### B. Bill (Invoice)
```typescript
{
  billNumber: string;        // auto-generated, unique (e.g., INV-2026-0001)
  customerName: string;      // required
  whatsappNumber: string;    // required, digits only
  items: [
    {
      categoryId: ObjectId;  // ref: Category
      categoryName: string;  // snapshot at time of billing
      quantity: number;      // min: 1
      price: number;         // min: 0
      discountType: 'flat' | 'percentage';
      discountValue: number; // default: 0, min: 0
      itemTotal: number;     // computed net total for this row
    }
  ];
  subtotal: number;          // sum of all itemTotal
  totalDiscountType: 'flat' | 'percentage';
  totalDiscountValue: number; // default: 0, min: 0
  totalDiscountAmount: number; // computed flat discount amount
  grandTotal: number;        // subtotal - totalDiscountAmount (>= 0)
  createdAt: Date;
  updatedAt: Date;
}
```

## 4. API Endpoints

### Categories (`/api/categories`)
- `GET /api/categories` — List all categories (support `?activeOnly=true` and `?search=...`).
- `GET /api/categories/:id` — Get single category by ID.
- `POST /api/categories` — Create a new category.
- `PUT /api/categories/:id` — Update category details.
- `DELETE /api/categories/:id` — Delete a category (or soft-delete by setting `isActive: false` if referenced in existing bills).

### Bills (`/api/bills`)
- `GET /api/bills` — List bills with pagination (`?page=1&limit=10`), date range, or search by `customerName` / `billNumber`.
- `GET /api/bills/:id` — Get a single bill by ID.
- `POST /api/bills` — Create a new bill. **Always recalculate `itemTotal`, `subtotal`, `totalDiscountAmount`, and `grandTotal` on the server**—never trust client-sent totals.
- `DELETE /api/bills/:id` — Delete a bill (optional admin cleanup).

### Dashboard Analytics (`/api/dashboard`)
- `GET /api/dashboard/summary` — Returns:
  - `todaySales`, `monthSales`, `totalBills`, `averageOrderValue`, `activeCategoriesCount`
- `GET /api/dashboard/sales-trend?range=week|month|year` — Returns time-series array `[{ label, totalSales, billCount }]` for line/bar charts.
- `GET /api/dashboard/category-sales` — Returns aggregated sales per category `[{ categoryName, totalSales, itemCount }]` for doughnut/pie charts.

## 5. Folder Structure
```text
src/
├── config/
│   ├── env.ts
│   └── db.ts
├── models/
│   ├── category.model.ts
│   └── bill.model.ts
├── controllers/
│   ├── category.controller.ts
│   ├── bill.controller.ts
│   └── dashboard.controller.ts
├── routes/
│   ├── category.routes.ts
│   ├── bill.routes.ts
│   └── dashboard.routes.ts
├── services/
│   └── billing-calculation.service.ts
├── validators/
│   ├── category.validator.ts
│   └── bill.validator.ts
├── middlewares/
│   ├── error.middleware.ts
│   └── validate.middleware.ts
├── app.ts
└── server.ts
```

## 6. Business Rules & Coding Guidelines for AI
- **Server-Side Calculation:** Always validate and recompute all item discounts, bill discounts, and grand totals in `billing-calculation.service.ts` before saving.
- **Snapshot Category Name:** Store `categoryName` inside each bill item so renaming or deleting a category never corrupts historical invoices.
- **Discount Safety:** If `discountType === 'percentage'`, validate `0 <= discountValue <= 100`. Never allow negative totals.
- **Consistent API Responses:**
  - Success: `{ success: true, data: ... }`
  - Error: `{ success: false, message: '...', errors?: [...] }`
- **Centralized Error Handling:** Use a global Express error middleware to catch validation errors, duplicate key errors (e.g., duplicate category name), and invalid ID formats cleanly.
- **WhatsApp Note:** By default, the frontend generates the `https://wa.me/...` link for direct zero-cost sharing. Only add WhatsApp Business API webhook/sending logic if explicitly requested later.