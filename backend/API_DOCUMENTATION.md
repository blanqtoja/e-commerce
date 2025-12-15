# API Documentation

Base URL: `http://localhost:3000`

## Table of Contents
- [Authentication](#authentication)
- [Categories](#categories)
- [Products](#products)
- [Orders](#orders)
- [Order Status](#order-status)
- [Gemini AI](#gemini-ai)
- [Initialization](#initialization)

---

## Authentication

### Register User
**POST** `/auth/register`

Creates a new user account.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "Password123",
  "username": "johndoe"
}
```

**Response:** `201 Created`
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "60d5ec49f1b2c72b8c8e4f1a",
    "email": "user@example.com"
  }
}
```

**Errors:**
- `400` - Validation error (invalid email, weak password, etc.)
- `409` - User already exists

---

### Login
**POST** `/auth/login`

Authenticates a user and returns a JWT token.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "Password123"
}
```

**Response:** `200 OK`
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "60d5ec49f1b2c72b8c8e4f1a",
    "email": "user@example.com",
    "type": "CLIENT"
  }
}
```

**Errors:**
- `401` - Invalid credentials
- `404` - User not found

---

### Register Admin
**POST** `/auth/register-admin`

Creates a new admin account. Requires admin authentication.

**Headers:**
```
Authorization: Bearer <admin_token>
```

**Request Body:**
```json
{
  "email": "admin@example.com",
  "password": "AdminPass123",
  "username": "admin"
}
```

**Response:** `201 Created`
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "60d5ec49f1b2c72b8c8e4f1a",
    "email": "admin@example.com",
    "role": "ADMIN"
  }
}
```

**Errors:**
- `401` - Unauthorized (missing or invalid token)
- `403` - Forbidden (not an admin)

---

## Categories

### Get All Categories
**GET** `/categories`

Returns all product categories.

**Response:** `200 OK`
```json
[
  {
    "_id": "60d5ec49f1b2c72b8c8e4f1a",
    "name": "Electronics",
    "description": "Electronic devices"
  }
]
```

**Response:** `204 No Content` - No categories found

---

### Create Category
**POST** `/categories`

Creates a new category.

**Request Body:**
```json
{
  "name": "Electronics",
  "description": "Electronic devices"
}
```

**Response:** `201 Created`
```json
{
  "_id": "60d5ec49f1b2c72b8c8e4f1a",
  "name": "Electronics",
  "description": "Electronic devices"
}
```

**Errors:**
- `400` - Validation error

---

## Products

### Get All Products
**GET** `/products`

Returns all products.

**Response:** `200 OK`
```json
[
  {
    "_id": "60d5ec49f1b2c72b8c8e4f1a",
    "name": "Laptop",
    "description": "Gaming laptop",
    "price": 1200,
    "weight": 2.5,
    "category": "60d5ec49f1b2c72b8c8e4f1b"
  }
]
```

**Response:** `204 No Content` - No products found

---

### Get Product by ID
**GET** `/products/:id`

Returns a single product by ID.

**Response:** `200 OK`
```json
{
  "_id": "60d5ec49f1b2c72b8c8e4f1a",
  "name": "Laptop",
  "description": "Gaming laptop",
  "price": 1200,
  "weight": 2.5,
  "category": {
    "_id": "60d5ec49f1b2c72b8c8e4f1b",
    "name": "Electronics"
  }
}
```

**Errors:**
- `404` - Product not found
- `400` - Invalid ID format

---

### Create Product
**POST** `/products`

Creates a new product.

**Request Body:**
```json
{
  "name": "Laptop",
  "description": "Gaming laptop",
  "price": 1200,
  "weight": 2.5,
  "category": "60d5ec49f1b2c72b8c8e4f1b"
}
```

**Response:** `201 Created`
```json
{
  "_id": "60d5ec49f1b2c72b8c8e4f1a",
  "name": "Laptop",
  "description": "Gaming laptop",
  "price": 1200,
  "weight": 2.5,
  "category": "60d5ec49f1b2c72b8c8e4f1b"
}
```

**Errors:**
- `400` - Validation error

---

### Update Product
**PATCH** `/products/:id`

Updates an existing product.

**Request Body:**
```json
{
  "price": 1100,
  "description": "Updated gaming laptop"
}
```

**Response:** `200 OK`
```json
{
  "_id": "60d5ec49f1b2c72b8c8e4f1a",
  "name": "Laptop",
  "description": "Updated gaming laptop",
  "price": 1100,
  "weight": 2.5,
  "category": "60d5ec49f1b2c72b8c8e4f1b"
}
```

**Errors:**
- `404` - Product not found
- `400` - Validation error

---

## Orders

### Get All Orders
**GET** `/orders`

Returns all orders.

**Response:** `200 OK`
```json
[
  {
    "_id": "60d5ec49f1b2c72b8c8e4f1a",
    "username": "60d5ec49f1b2c72b8c8e4f1b",
    "email": "user@example.com",
    "phone": "+1234567890",
    "status": "NEW",
    "ack_date": null,
    "products": [
      {
        "product": "60d5ec49f1b2c72b8c8e4f1c",
        "amount": 2
      }
    ],
    "opinions": []
  }
]
```

**Response:** `204 No Content` - No orders found

---

### Create Order
**POST** `/orders`

Creates a new order.

**Request Body:**
```json
{
  "username": "60d5ec49f1b2c72b8c8e4f1b",
  "email": "user@example.com",
  "phone": "+1234567890",
  "status": "NEW",
  "products": [
    {
      "product": "60d5ec49f1b2c72b8c8e4f1c",
      "amount": 2
    }
  ]
}
```

**Response:** `201 Created`
```json
{
  "_id": "60d5ec49f1b2c72b8c8e4f1a",
  "username": "60d5ec49f1b2c72b8c8e4f1b",
  "email": "user@example.com",
  "phone": "+1234567890",
  "status": "NEW",
  "products": [
    {
      "product": "60d5ec49f1b2c72b8c8e4f1c",
      "amount": 2
    }
  ]
}
```

**Errors:**
- `400` - Validation error (invalid email, phone, missing products, etc.)

---

### Update Order
**PATCH** `/orders/id/:id`

Updates an order with business rule validation.

**Request Body:**
```json
{
  "status": "APPROVED",
  "ack_date": "2025-12-15T10:00:00Z"
}
```

**Response:** `200 OK`
```json
{
  "_id": "60d5ec49f1b2c72b8c8e4f1a",
  "username": "60d5ec49f1b2c72b8c8e4f1b",
  "email": "user@example.com",
  "phone": "+1234567890",
  "status": "APPROVED",
  "ack_date": "2025-12-15T10:00:00Z",
  "products": [...]
}
```

**Business Rules:**
- Cannot change status of canceled orders
- Cannot change completed orders to APPROVED/NOT_APPROVED
- Cannot change from APPROVED to NOT_APPROVED

**Errors:**
- `404` - Order not found
- `400` - Business rule violation
- `500` - Internal server error

---

### Get Orders by Status
**GET** `/orders/status/id/:id`

Returns all orders with a specific status.

**Response:** `200 OK`
```json
[
  {
    "_id": "60d5ec49f1b2c72b8c8e4f1a",
    "status": "APPROVED",
    ...
  }
]
```

**Response:** `204 No Content` - No orders with this status

---

### Add Opinion to Order
**POST** `/orders/:id/opinion`

Adds a customer opinion/review to a completed or canceled order.

**Request Body:**
```json
{
  "text": "Great product, fast delivery!",
  "stars": 5
}
```

**Response:** `200 OK`
```json
{
  "_id": "60d5ec49f1b2c72b8c8e4f1a",
  "opinions": [
    {
      "text": "Great product, fast delivery!",
      "stars": 5,
      "createdAt": "2025-12-15T10:00:00Z"
    }
  ],
  ...
}
```

**Errors:**
- `400` - Opinion validation error (stars must be 1-5, text required)
- `403` - Cannot add opinion (order not completed/canceled)
- `404` - Order not found

---

## Order Status

### Get All Order Statuses
**GET** `/status`

Returns all possible order statuses.

**Response:** `200 OK`
```json
[
  {
    "_id": "60d5ec49f1b2c72b8c8e4f1a",
    "name": "NEW"
  },
  {
    "_id": "60d5ec49f1b2c72b8c8e4f1b",
    "name": "APPROVED"
  },
  {
    "_id": "60d5ec49f1b2c72b8c8e4f1c",
    "name": "COMPLETED"
  },
  {
    "_id": "60d5ec49f1b2c72b8c8e4f1d",
    "name": "CANCELED"
  }
]
```

**Response:** `204 No Content` - No statuses found

---

## Gemini AI

### Generate Product Description
**POST** `/gemini/generate`

Generates an SEO-optimized HTML description for a product using Google Gemini AI.

**Request Body:**
```json
{
  "id": "60d5ec49f1b2c72b8c8e4f1a"
}
```

**Response:** `200 OK`
```json
{
  "description": "<div><h1>Product Name</h1><p>AI-generated SEO description...</p></div>"
}
```

**Errors:**
- `404` - Product not found
- `400` - Invalid request
- `500` - AI generation error

---

## Initialization

### Seed Database from JSON
**POST** `/init/seed`

Seeds the database with users, categories, products, order statuses, and orders from a JSON file. **Admin only.**

**Headers:**
```
Authorization: Bearer <admin_token>
Content-Type: application/json
```

**Request Body:**
```json
{
  "users": [
    {
      "email": "admin@shop.com",
      "password": "Admin123",
      "username": "admin",
      "role": "ADMIN"
    }
  ],
  "categories": [
    {
      "name": "Electronics",
      "description": "Electronic devices"
    }
  ],
  "products": [
    {
      "name": "Laptop",
      "description": "Gaming laptop",
      "price": 1200,
      "weight": 2.5,
      "category": "Electronics"
    }
  ],
  "orderStatuses": [
    {"name": "NEW"},
    {"name": "APPROVED"},
    {"name": "COMPLETED"},
    {"name": "CANCELED"}
  ],
  "orders": [
    {
      "username": "60d5ec49f1b2c72b8c8e4f1b",
      "email": "user@example.com",
      "phone": "+1234567890",
      "status": "NEW",
      "products": [
        {
          "productName": "Laptop",
          "amount": 1
        }
      ]
    }
  ]
}
```

**Response:** `201 Created`
```json
{
  "message": "Database seeded successfully",
  "results": {
    "users": 1,
    "categories": 1,
    "products": 1,
    "orderStatuses": 4,
    "orders": 1
  }
}
```

**Query Parameters:**
- `clear=true` - Clear all data before seeding

**Errors:**
- `401` - Unauthorized
- `403` - Forbidden (not an admin)
- `400` - Validation error

---

### Clear Database
**DELETE** `/init/clear`

Deletes all data from the database. **Admin only.**

**Headers:**
```
Authorization: Bearer <admin_token>
```

**Response:** `200 OK`
```json
{
  "message": "Database cleared"
}
```

**Errors:**
- `401` - Unauthorized
- `403` - Forbidden (not an admin)

---

## Error Responses

All endpoints may return the following error formats:

### 400 Bad Request
```json
{
  "error": "ValidationError",
  "message": "Validation failed: email is invalid"
}
```

### 401 Unauthorized
```json
{
  "error": "Unauthorized",
  "message": "Missing or invalid token"
}
```

### 403 Forbidden
```json
{
  "error": "Forbidden",
  "message": "Insufficient permissions"
}
```

### 404 Not Found
```json
{
  "error": "NotFoundError",
  "message": "Product 60d5ec49f1b2c72b8c8e4f1a not found"
}
```

### 500 Internal Server Error
```json
{
  "error": "InternalServerError",
  "message": "An unexpected error occurred"
}
```

---

## Authentication

Most endpoints require JWT authentication. Include the token in the Authorization header:

```
Authorization: Bearer <your_jwt_token>
```

Tokens are obtained from `/auth/login` or `/auth/register` endpoints.

### Token Payload
```json
{
  "id": "60d5ec49f1b2c72b8c8e4f1a",
  "email": "user@example.com",
  "role": "CLIENT",
  "iat": 1640000000,
  "exp": 1640604800
}
```

---

## Rate Limiting

Currently no rate limiting is implemented. Consider implementing rate limiting for production use.

---

## CORS

CORS is enabled for all origins in development mode. Configure appropriately for production.

---

## Environment Variables

Required environment variables:

```env
PORT=3000
MONGODB_USER=your_mongodb_user
MONGODB_PSWD=your_mongodb_password
MONGODB_CLUSTER=your_cluster.mongodb.net
MONGODB_DB=shop_crm
GEMINI_API_KEY=your_gemini_api_key
JWT_SECRET=your_jwt_secret_key
JWT_EXPIRES_IN=7d
```
