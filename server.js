const express = require('express');
const app = express();
const PORT = 3000;

// Middleware to parse incoming JSON request bodies
app.use(express.json());

// Counter used to generate unique numeric IDs for new products
let nextId = 3;

// In-memory storage 
let products = [
  {
    id: 1,
    name: 'Wireless Noise-Canceling Headphones',
    description: 'Over-ear Bluetooth headphones with active noise cancellation.',
    price: 129.99,
    category: 'Electronics',
    brand: 'SoundPulse',
    stock: 45,
    sku: 'SP-WH-001',
    rating: 4.7,
    isAvailable: true
  },
  {
    id: 2,
    name: 'Stainless Steel Thermal Flask',
    description: 'Insulated 1L bottle that keeps drinks cold for 24 hours.',
    price: 24.5,
    category: 'Home & Kitchen',
    brand: 'PeakGear',
    stock: 120,
    sku: 'PG-FL-002',
    rating: 4.9,
    isAvailable: true
  }
];

// Helper to normalize/validate the 10 product qualities
function buildProduct(body, existingId = null) {
  const id = existingId !== null ? existingId : nextId++;
  const stock = body.stock !== undefined ? Number(body.stock) : 0;

  return {
    id,
    name: body.name ?? 'Unnamed Product',
    description: body.description ?? '',
    price: body.price !== undefined ? Number(body.price) : 0,
    category: body.category ?? 'General',
    brand: body.brand ?? 'Generic',
    stock,
    sku: body.sku ?? `SKU-${id}`,
    rating: body.rating !== undefined ? Number(body.rating) : 0,
    isAvailable: body.isAvailable !== undefined ? Boolean(body.isAvailable) : stock > 0
  };
}

// CREATE product
app.post('/products', (req, res) => {
  if (!req.body || !req.body.name || req.body.price === undefined) {
    return res.status(400).json({ message: 'name and price are required' });
  }

  const newProduct = buildProduct(req.body);
  products.push(newProduct);

  return res.status(201).json({
    message: 'Product created',
    data: newProduct
  });
});

// GET all products
app.get('/products', (req, res) => {
  return res.status(200).json({
    count: products.length,
    data: products
  });
});

// GET product by ID
app.get('/products/:id', (req, res) => {
  const id = Number(req.params.id);
  const product = products.find((item) => item.id === id);

  if (!product) {
    return res.status(404).json({ message: 'Product not found' });
  }

  return res.status(200).json({ data: product });
});

// UPDATE product by ID (supports partial or full updates while keeping ID intact)
app.put('/products/:id', (req, res) => {
  const id = Number(req.params.id);
  const index = products.findIndex((item) => item.id === id);

  if (index === -1) {
    return res.status(404).json({ message: 'Product not found' });
  }

  const merged = { ...products[index], ...req.body };
  const updatedProduct = buildProduct(merged, id);
  products[index] = updatedProduct;

  return res.status(200).json({
    message: 'Product updated',
    data: updatedProduct
  });
});

// DELETE product by ID
app.delete('/products/:id', (req, res) => {
  const id = Number(req.params.id);
  const index = products.findIndex((item) => item.id === id);

  if (index === -1) {
    return res.status(404).json({ message: 'Product not found' });
  }

  const [deletedProduct] = products.splice(index, 1);

  return res.status(200).json({
    message: 'Product deleted',
    data: deletedProduct
  });
});

// Start the server
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});