# Snitch Backend

A RESTful e-commerce backend API built with **Node.js**, **Express 5**, **MongoDB (Mongoose)**, **JWT authentication** with refresh token rotation, and **ImageKit** for product image uploads.

---

## Tech Stack

- **Runtime & Framework:** Node.js (ES Modules), Express (`^5.3.0`)
- **Database:** MongoDB with Mongoose (`^9.13.1`)
- **Authentication:** `jsonwebtoken`, `bcrypt`, `cookie-parser`
- **Validation & File Upload:** `express-validator`, `multer` (memory storage)
- **Media Storage:** ImageKit (`@imagekit/nodejs`)
- **Configuration & Dev:** `dotenv`, `nodemon`

---

## Prerequisites

Make sure you have the following before running the server:

- **Node.js** (v18+ recommended) and **npm**
- **MongoDB** (local instance or a MongoDB Atlas connection string)
- **ImageKit** account (for product image uploads)

---

## Getting Started

### 1. Navigate to the project directory

```bash
cd Snitch
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file in the `Snitch/` root directory with the following variables:

```env
PORT=3000
MONGODB_URL=mongodb://localhost:27017/snitch
ACCESS_TOKEN_SECRET=your_access_token_secret
REFRESH_TOKEN_SECRET=your_refresh_token_secret
IMAGEKIT_PRIVATE_KEY=your_imagekit_private_key
```

| Variable | Description |
| :--- | :--- |
| `PORT` | Port number the Express server listens on |
| `MONGODB_URL` | MongoDB connection URI |
| `ACCESS_TOKEN_SECRET` | Secret key used to sign short-lived JWT access tokens (`15min`) |
| `REFRESH_TOKEN_SECRET` | Secret key used to sign long-lived JWT refresh tokens (`30d`) |
| `IMAGEKIT_PRIVATE_KEY` | Private API key from your ImageKit dashboard |

### 4. Start the server

**Development mode (with auto-reload via `nodemon`):**

```bash
npm run dev
```

**Standard start:**

```bash
node server.js
```

Once connected to MongoDB, the console will log:

```text
mongodb connected
server is running on port <PORT>
```

---

## Project Structure

```text
Snitch/
├── server.js                        # Entry point (connects DB & starts server)
├── package.json
├── .env                             # Environment variables (not committed)
└── src/
    ├── app/
    │   └── app.js                   # Express app setup, middleware & route mounting
    ├── config/
    │   ├── config.js                # Loads environment variables via dotenv
    │   └── db.js                    # MongoDB connection helper
    ├── controllers/
    │   ├── auth.controller.js       # Register, login, refresh token, current user
    │   ├── product.controller.js    # Product CRUD & publish/unpublish logic
    │   └── cart.controller.js       # Cart operations (WIP)
    ├── middleware/
    │   └── auth.middleware.js       # JWT verification & seller role guard
    ├── models/
    │   ├── user.model.js            # User schema (roles: user, seller)
    │   ├── product.model.js         # Product schema (pricing, sizes, images)
    │   └── cart.model.js            # Cart schema
    ├── routes/
    │   ├── auth.routes.js           # /api/auth routes
    │   ├── product.routes.js        # /api/products routes
    │   └── cart.routers.js          # /api/cart routes (WIP)
    ├── services/
    │   └── storage.service.js       # ImageKit file upload helper (folder: "snitch")
    ├── utils/
    │   └── auth.utils.js            # Access & refresh token sign/verify helpers
    └── validators/
        ├── auth.validator.js        # Register & login request validation
        ├── product.validator.js     # Product creation validation
        └── cart.validator.js        # Add-to-cart validation
```

---

## Architecture & Working Flow

### 1. System Architecture & Request Pipeline

```mermaid
flowchart LR
    Client["Client (Web / Mobile / Postman)"] --> App["Express App (express.json + cookieParser)"]

    App --> AuthRoute["/api/auth"]
    App --> ProdRoute["/api/products"]
    App -. "WIP (Not Mounted)" .-> CartRoute["/api/cart"]

    AuthRoute --> AuthVal["express-validator"]
    AuthRoute --> AuthMW["authenticateUser (JWT)"]
    AuthVal --> AuthCtrl["auth.controller"]
    AuthMW --> AuthCtrl

    ProdRoute --> AuthMW2["authenticateUser (JWT)"]
    AuthMW2 --> RoleMW["authenticateRole (seller)"]
    RoleMW --> Multer["Multer (Memory, max 5 files / 2MB)"]
    Multer --> ProdVal["createProductValidator"]
    ProdVal --> ProdCtrl["product.controller"]
    AuthMW2 --> ProdCtrl

    AuthCtrl --> DB[("MongoDB (Mongoose)")]
    ProdCtrl --> DB
    ProdCtrl --> ImageKit["ImageKit Storage Service"]
```

### 2. Authentication & Token Rotation Flow

```mermaid
sequenceDiagram
    actor User
    participant API as Express Auth API
    participant DB as MongoDB

    User->>API: POST /api/auth/register or /login
    API->>DB: Verify / Create User & Store refreshToken
    API-->>User: 200/201 + accessToken (15m) + Set-Cookie: refreshToken (30d, httpOnly)

    User->>API: Protected Request (Authorization: Bearer accessToken)
    API->>API: authenticateUser verifies JWT
    API-->>User: 200 OK (or 401 if expired/invalid)

    User->>API: POST /api/auth/refresh (sends refreshToken cookie)
    API->>DB: Verify refreshToken matches stored user.refreshToken
    alt Token Valid
        API->>DB: Save rotated refreshToken
        API-->>User: 200 OK + new accessToken + new refreshToken cookie
    else Token Mismatch
        API->>DB: Clear user.refreshToken (null)
        API-->>User: 401 Unauthorized
    end
```

### 3. Product Creation & Publishing Flow

```mermaid
flowchart TD
    A["Seller sends POST /api/products/create (multipart/form-data)"] --> B["authenticateUser: Verify Bearer accessToken"]
    B --> C{"Role == 'seller'?"}
    C -- No --> C1["401 Unauthorized: Invalid role"]
    C -- Yes --> D["Multer parses up to 5 images (2MB max each) into memory"]
    D --> E["Parse JSON strings for price & sizes"]
    E --> F["createProductValidator validates fields"]
    F -- Invalid --> F1["400 Bad Request"]
    F -- Valid --> G["Upload image buffers to ImageKit (folder: 'snitch')"]
    G --> H["Save product in MongoDB (published: false)"]
    H --> I["201 Created: Product returned"]
    I --> J["Seller calls POST /api/products/publish/:id"]
    J --> K["Product updated (published: true) & visible on GET /api/products"]
```

---

## Authentication & Authorization

- **Access Token:** Short-lived JWT (`15min`) returned in the JSON response on `/register`, `/login`, and `/refresh`. Pass it in protected requests via the `Authorization` header:
  ```text
  Authorization: Bearer <accessToken>
  ```
- **Refresh Token:** Long-lived JWT (`30d`) stored in the database and set as an `httpOnly` cookie named `refreshToken`. Calling `POST /api/auth/refresh` rotates both tokens and invalidates mismatched tokens.
- **Roles:**
  - `user` (default on registration)
  - `seller` (required by `authenticateRole` middleware for creating, listing all, publishing, and unpublishing products)

---

## API Reference

### Health Check

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/` | Public | Returns `"HEllo"` to verify the server is running |

### Auth (`/api/auth`)

| Method | Endpoint | Access | Request Body / Cookies | Description |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | `{ "name", "email", "password" }` | Register a new user (`name`: 3–50 chars, `password`: min 6 chars) |
| `POST` | `/api/auth/login` | Public | `{ "email", "password" }` | Authenticate user, return `accessToken`, set `refreshToken` cookie |
| `POST` | `/api/auth/refresh` | Cookie | `refreshToken` (`httpOnly` cookie) | Rotate refresh token and issue a new `accessToken` |
| `GET` | `/api/auth/me` | Private | `Bearer <accessToken>` | Get the authenticated user's `id`, `name`, and `email` |

### Products (`/api/products`)

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/products/create` | Seller | Create a new product with up to 5 images |
| `GET` | `/api/products` | Private (`user` / `seller`) | List all published products (`published: true`) |
| `GET` | `/api/products/all` | Seller | List all products (published and unpublished) |
| `POST` | `/api/products/publish/:id` | Seller | Publish a product by ID |
| `POST` | `/api/products/unpublish/:id` | Seller | Unpublish a product by ID |

#### Creating a Product (`POST /api/products/create`)

Send as `multipart/form-data` (max **5** files under the `images` field, **2 MB** per file). Because `price` and `sizes` arrive as form fields, they are parsed as JSON before validation:

| Field | Type | Validation / Notes |
| :--- | :--- | :--- |
| `title` | `string` | 5–50 characters, letters, spaces, and `-` only |
| `description` | `string` | 10–100 characters, alphanumeric, spaces, `,`, and `.` |
| `price` | JSON string | e.g. `{"amount": 1499, "currency": "INR"}` (`currency`: `"INR"` or `"USD"`, `amount >= 0`) |
| `sizes` | JSON string | e.g. `[{"size": "M", "stock": 10}]` (`size`: `XS`, `S`, `M`, `L`, `XL`, `XXL`; `stock`: integer `>= 0`) |
| `images` | File(s) | Up to 5 image files, max 2 MB each (uploaded to ImageKit) |

### Cart (`/api/cart` — Work in Progress)

Cart routes (`POST /api/cart` and `GET /api/cart`), controller, validator, and model are implemented in `src/`, but the cart router is not yet mounted in `src/app/app.js` (line 20). Before enabling `/api/cart`:
- Export `router` from `src/routes/cart.routers.js` and mount it in `src/app/app.js`.
- Update the middleware import in `src/routes/cart.routers.js` from `../middleware/authMiddleware.js` to `../middleware/auth.middleware.js`.

---

## Data Models

- **User (`user`):** `email` (unique), `name`, `hash_password`, `role` (`"user"` | `"seller"`), `refreshToken`
- **Product (`product`):** `title`, `description`, `price` (`amount`, `currency`), `images` (max 5 URLs), `sizes` (`size`, `stock`), `seller` (`ObjectId`), `published` (`boolean`, default `false`)
- **Cart (`carts`):** `user` (`ObjectId`), `products` (`product`, `quantity`, `size`)
