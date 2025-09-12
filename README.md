# E-commerce Express Server

A RESTful API server for an e-commerce application built with Express.js.

## Features

- **Product Management**: Filter products by categories, sort by price and title (asc/desc)
- **Shopping Cart**: Create and manage user carts with persistent storage
- **User Management**: Simple authentication system
- **Categories**: API to fetch all available product categories
- **CORS Enabled**: Ready for frontend integration
- **Security**: Helmet.js for security headers
- **Logging**: Morgan for request logging

## Installation

1. Install dependencies:

```bash
npm install
```

2. Start the development server:

```bash
npm run dev
```

3. For production:

```bash
npm start
```

## API Endpoints

### Products

- `GET /api/products` - Get all products with filtering and sorting
  - Query parameters:
    - `category` - Filter by category
    - `sortBy` - Sort field (price, title)
    - `order` - Sort order (asc, desc)
- `GET /api/products/:id` - Get single product

### Cart

- `GET /api/cart/:userId` - Get user's cart
- `POST /api/cart/:userId/items` - Add item to cart
- `PUT /api/cart/:userId/items/:itemId` - Update cart item quantity
- `DELETE /api/cart/:userId/items/:itemId` - Remove item from cart
- `DELETE /api/cart/:userId` - Clear entire cart

### Users

- `POST /api/users/register` - Register new user
- `POST /api/users/login` - User login
- `GET /api/users/profile` - Get user profile (requires authentication)
- `PUT /api/users/profile` - Update user profile (requires authentication)
- `GET /api/users/:id` - Get public user info

### Categories

- `GET /api/categories` - Get all categories
- `GET /api/categories/:id` - Get single category
- `GET /api/categories/name/:name` - Get category by name

## Environment Variables

Create a `.env` file in the root directory:

```
PORT=3000
NODE_ENV=development
MOCKOON_BASE_URL=http://localhost:3001
```

## Project Structure

```
├── server.js              # Main server file
├── package.json           # Dependencies and scripts
├── .env                   # Environment variables
├── routes/                # API routes
│   ├── products.js        # Product endpoints
│   ├── cart.js           # Cart endpoints
│   ├── users.js          # User endpoints
│   └── categories.js     # Category endpoints
├── middleware/           # Custom middleware
│   └── index.js         # Authentication, logging, etc.
├── utils/               # Utility functions
│   └── helpers.js       # Validation, response helpers
└── data/               # Data storage (if needed)
```

## Usage Examples

### Filter products by category:

```
GET /api/products?category=smartphones
```

### Sort products by price (descending):

```
GET /api/products?sortBy=price&order=desc
```

### Add item to cart:

```
POST /api/cart/user123/items
{
  "productId": 1,
  "title": "iPhone 15 Pro",
  "price": 999,
  "quantity": 2
}
```

## Authentication

The server includes a simple token-based authentication system. For production use, consider implementing JWT tokens and proper password hashing.

## Data Storage

Currently uses in-memory storage for development. For production, integrate with a database (MongoDB, PostgreSQL, etc.).

## License

ISC
