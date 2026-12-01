# Ghar-ka-Jhoola

> A full-stack e-commerce web application for clothing and accessories built with Node.js, Express, EJS, and PostgreSQL.

---

## Features

- **User Authentication**: Registration, login, and logout powered by `passport` (`passport-local`) and `express-session`.
- **Storefront & Categories**: Browse products across categories (`upper`, `lower`, `shoes`, and `accessory`) with multi-image product support and discounted price display.
- **Product Search & Detail View**: Search products by name (`/search`) and view full product details with image galleries (`/product-specific`).
- **Cookie-Based Cart & Checkout**: Add/load cart items via cookies (`/cart-items`), complete checkout (`/checkout`), record orders in PostgreSQL (`/procced`), and trigger the payment API integration.
- **Admin Dashboard**: Restricted admin routes (`ensureAdmin`) to:
  - Upload new products with up to 5 images stored as `BYTEA` in PostgreSQL (`/additem`, `/upload`)
  - View, edit, and delete products (`/products`, `/edit`, `/delete`)
  - View registered users (`/adminusers`)
  - View customer orders and sales records (`/order`)

---

## Tech Stack

- **Backend**: Node.js (ES Modules), Express, Passport (`passport-local`), `express-session`, `cookie-parser`, `body-parser`, `multer`, `axios`
- **Frontend**: EJS templates, HTML, CSS, client-side JavaScript
- **Database**: PostgreSQL (`pg`)

---

## Project Structure

```text
.
├── index.js            # Express server, routes, Passport auth, and DB queries
├── package.json        # Project metadata and dependencies
├── package-lock.json
├── queries.sql         # PostgreSQL table definitions
├── public/             # Static assets
│   ├── css/            # Stylesheets (admin, checkout, main, products, style)
│   ├── img/            # Static images
│   └── js/             # Client scripts (cart, checkout, form-validation, pagination, slider)
└── views/              # EJS templates and partials
    ├── partials/       # Shared headers, footers, and navigation
    ├── home.ejs
    ├── index.ejs
    ├── login.ejs
    ├── register.ejs
    ├── category.ejs
    ├── upper.ejs
    ├── lower.ejs
    ├── shoes.ejs
    ├── access.ejs
    ├── specfic.ejs
    ├── checkout.ejs
    ├── additem.ejs
    ├── products.ejs
    ├── order.ejs
    └── users.ejs
```

---

## Database Setup

The database schema is defined in [`queries.sql`](./queries.sql) and includes four tables:

- `users` (`id`, `email`, `password`)
- `products` (`id`, `name`, `description`, `price`, `category`, `quantity`)
- `product_images` (`id`, `product_id`, `image`)
- `sales` (`id`, `name`, `email`, `products`, `address`, `payment`, `total`)

Run the SQL statements in [`queries.sql`](./queries.sql) against your PostgreSQL database before starting the app.

---

## Getting Started

1. **Clone the repository**
   ```bash
   git clone https://github.com/Riten13/Postgres-Imp.git
   cd Postgres-Imp
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables & database**
   - Execute `queries.sql` in your PostgreSQL instance.
   - Copy `.env.example` to `.env` and fill in your PostgreSQL connection details (`PG_USER`, `PG_HOST`, `PG_DATABASE`, `PG_PASSWORD`, `PG_PORT`, `PG_SSL`), `SESSION_SECRET`, and `ADMIN_EMAIL`.

4. **Run the server**
   ```bash
   npm start
   ```
   Or with auto-reload during development:
   ```bash
   npm run dev
   ```

5. **Open in browser**
   Visit `http://localhost:3000`.

---

## Key Routes

| Method | Route | Description |
| --- | --- | --- |
| `GET` | `/` | Landing page |
| `GET` / `POST` | `/register` | User registration |
| `GET` / `POST` | `/login` | User/admin authentication |
| `GET` | `/logout` | End current session |
| `GET` | `/user` | Authenticated product storefront |
| `GET` | `/upper`, `/lower`, `/shoes`, `/accessories` | Category product listings |
| `GET` | `/search` | Search products by name |
| `POST` | `/product-specific` | Single product detail page |
| `GET` | `/cart-items` | Fetch cart products from cookies |
| `GET` | `/checkout` | Checkout page |
| `POST` | `/procced` | Save order to `sales` and call payment API |
| `GET` | `/additem`, `/products`, `/adminusers` | Admin-only management views |
| `POST` | `/upload`, `/edit`, `/delete` | Admin product CRUD actions |
| `GET` | `/order` | View order/sales history |

---

## Security Note

Keep `.env` out of version control (`.gitignore` excludes it) and hash user passwords with `bcrypt` before deploying to production.
