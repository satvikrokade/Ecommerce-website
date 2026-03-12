# API Testing Guide

You can test the APIs using the following `curl` commands or by importing the logic into Postman.

### 1. Products

**View All Products**
```bash
curl -X GET http://127.0.0.1:8000/api/products/
```

**Add Product**
```bash
curl -X POST http://127.0.0.1:8000/api/products/ \
     -H "Content-Type: application/json" \
     -d '{"name": "Tablet", "description": "High resolution tablet", "price": 299.99, "stock_quantity": 20, "category": "Electronics"}'
```

### 2. Cart

**Add Item to Cart**
```bash
curl -X POST http://127.0.0.1:8000/api/cart/add_to_cart/ \
     -H "Content-Type: application/json" \
     -d '{"user_id": "satvik", "product_id": 1, "quantity": 1}'
```

**View Cart**
```bash
curl -X GET http://127.0.0.1:8000/api/cart/?user_id=satvik
```

### 3. Orders

**Place Order**
```bash
curl -X POST http://127.0.0.1:8000/api/orders/place_order/ \
     -H "Content-Type: application/json" \
     -d '{"user_id": "satvik"}'
```

**View Order History**
```bash
curl -X GET http://127.0.0.1:8000/api/orders/?user_id=satvik
```

### Business Logic Test (Insufficient Stock)
1. Add a product with stock 1.
2. Add that product to cart with quantity 5 (or try to place order).
3. System will return: `{"error": "Insufficient stock for [Product Name]. Available: 1"}`
