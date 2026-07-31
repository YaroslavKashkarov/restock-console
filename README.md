# Restock Console

An internal tool for the procurement team to manage product inventory and restocking orders.

## Features

### Screen 1 - Working List
- **Product Table**: High-density table view with essential product information
- **Search**: Real-time search by product name with debounce (300ms)
- **Category Filter**: Dropdown to filter products by category
- **Pagination**: 30 items per page with navigation controls
- **Low Stock Highlighting**: Visual indicators for products with low availability
- **Low Stock Counter**: Shows count of low-stock items on current page
- **URL State**: All filters (search, category, page) are stored in URL for shareable links
- **Add to Order**: Quick action to add items to order with persistent counter

### Screen 2 - Product Details
- **Product Information**: Title, brand, SKU, description, price
- **Stock Status**: Current stock level with low-stock indicator
- **Image Gallery**: Multiple product images with thumbnail selection
- **Logistics Block**: Weight, dimensions, shipping info, return policy, warranty
- **Reviews**: Customer reviews with calculated average rating
- **Review Sorting**: Toggle between newest and oldest reviews first
- **Add to Order**: Add product to order from detail page
- **Navigation**: Back button preserves previous filters and page state

## Technical Stack

- **Framework**: Angular 18
- **Styling**: Tailwind CSS 3.4
- **HTTP Client**: Angular HttpClient
- **Routing**: Angular Router
- **State Management**: RxJS with services
- **API**: DummyJSON (https://dummyjson.com)

## Project Structure

```
src/
├── app/
│   ├── components/
│   │   ├── product-list/
│   │   │   ├── product-list.component.ts
│   │   │   ├── product-list.component.html
│   │   │   └── product-list.component.css
│   │   └── product-detail/
│   │       ├── product-detail.component.ts
│   │       ├── product-detail.component.html
│   │       └── product-detail.component.css
│   ├── services/
│   │   ├── product.service.ts
│   │   └── order.service.ts
│   ├── models/
│   │   └── product.model.ts
│   ├── app.component.ts
│   ├── app.component.html
│   ├── app.routes.ts
│   └── app.component.css
├── styles.css
├── main.ts
└── index.html
```

## Installation

```bash
npm install
```

## Development

```bash
npm start
```

Navigate to `http://localhost:4200/`. The application will automatically reload if you change any of the source files.

## Build

```bash
npm run build
```

The build artifacts will be stored in the `dist/` directory.

## Key Features Implementation

### Search with Debounce
- Implemented using RxJS `debounceTime` operator
- 300ms delay before API request to reduce server load
- Resets to page 1 when search query changes

### URL State Management
- All filters stored in query parameters
- Shareable links preserve user's view
- Browser back button works correctly
- Page reload restores previous state

### Order Management
- Order counter stored in localStorage
- Persists across page reloads
- Observable-based updates for reactive UI
- Accessible from header on all pages

### Low Stock Highlighting
- Visual row highlighting for low-stock items
- Red badge indicator next to stock count
- Counter in toolbar shows total low-stock items on page

### Responsive Design
- Mobile-friendly table layout
- Responsive grid for product details
- Touch-friendly buttons and controls
- Adapts to various screen sizes

## API Endpoints Used

- `GET /products?limit=30&skip=0` - Get product list with pagination
- `GET /products/search?q=query` - Search products by name
- `GET /products/{id}` - Get single product details
- `GET /products/categories` - Get all product categories
- `GET /products/category/{slug}` - Get products by category

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Notes

- All product data comes from the public DummyJSON API
- No authentication required
- Average rating is calculated from reviews, not using API's rating field
- Order data stored in browser's localStorage
