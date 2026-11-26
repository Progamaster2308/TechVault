import { Router, Request, Response } from 'express';
import { store } from '../models/store.js';
import { requireAuth, AuthenticatedRequest } from '../middleware/auth.js';
import { FinalPriceFacade } from '../services/pricing.js';

export const productsRouter = Router();

// ==========================================
// CATEGORIES (CategoryViewSet)
// ==========================================

// GET /products/categories/
productsRouter.get(['/categories', '/categories/'], (_req: Request, res: Response): void => {
  res.json(store.categories);
});

// POST /products/categories/
productsRouter.post(['/categories', '/categories/'], (req: Request, res: Response): void => {
  const { name } = req.body || {};
  if (!name || typeof name !== 'string' || !name.trim()) {
    res.status(400).json({ name: ['This field may not be blank.'] });
    return;
  }

  const category = store.createCategory(name.trim());
  res.status(201).json(category);
});

// GET /products/categories/:id/
productsRouter.get(['/categories/:id', '/categories/:id/'], (req: Request, res: Response): void => {
  const id = parseInt(req.params.id, 10);
  if (isNaN(id)) {
    res.status(404).json({ detail: 'Not found.' });
    return;
  }

  const category = store.getCategory(id);
  if (!category) {
    res.status(404).json({ detail: 'Not found.' });
    return;
  }

  res.json(category);
});

// PUT & PATCH /products/categories/:id/
productsRouter.all(['/categories/:id', '/categories/:id/'], (req: Request, res: Response, next): void => {
  if (req.method !== 'PUT' && req.method !== 'PATCH') {
    next();
    return;
  }

  const id = parseInt(req.params.id, 10);
  if (isNaN(id)) {
    res.status(404).json({ detail: 'Not found.' });
    return;
  }

  const { name } = req.body || {};
  if (name !== undefined && (!name || typeof name !== 'string' || !name.trim())) {
    res.status(400).json({ name: ['This field may not be blank.'] });
    return;
  }

  const updated = store.updateCategory(id, { name: name?.trim() });
  if (!updated) {
    res.status(404).json({ detail: 'Not found.' });
    return;
  }

  res.json(updated);
});

// DELETE /products/categories/:id/
productsRouter.delete(['/categories/:id', '/categories/:id/'], (req: Request, res: Response): void => {
  const id = parseInt(req.params.id, 10);
  if (isNaN(id)) {
    res.status(404).json({ detail: 'Not found.' });
    return;
  }

  const deleted = store.deleteCategory(id);
  if (!deleted) {
    res.status(404).json({ detail: 'Not found.' });
    return;
  }

  res.status(204).send();
});


// ==========================================
// PRODUCTS (ProductViewSet - IsAuthenticated)
// ==========================================

// GET /products/products/
productsRouter.get(['/products', '/products/'], requireAuth, (_req: AuthenticatedRequest, res: Response): void => {
  res.json(store.products);
});

// POST /products/products/
productsRouter.post(['/products', '/products/'], requireAuth, (req: AuthenticatedRequest, res: Response): void => {
  const { name, category, description, price, is_active } = req.body || {};

  if (!name || typeof name !== 'string' || !name.trim()) {
    res.status(400).json({ name: ['This field may not be blank.'] });
    return;
  }

  if (price === undefined || price === null || price === '') {
    res.status(400).json({ price: ['This field is required.'] });
    return;
  }

  const numPrice = parseFloat(price);
  if (isNaN(numPrice) || numPrice < 0) {
    res.status(400).json({ price: ['A valid number is required.'] });
    return;
  }

  // Validate category if provided
  let categoryId = category;
  if (categoryId !== undefined && categoryId !== null) {
    const parsedCatId = parseInt(categoryId, 10);
    const existingCategory = store.getCategory(parsedCatId);
    if (!existingCategory) {
      res.status(400).json({ category: [`Invalid pk "${categoryId}" - object does not exist.`] });
      return;
    }
    categoryId = parsedCatId;
  }

  const product = store.createProduct({
    name: name.trim(),
    category: categoryId,
    description: description || '',
    price: numPrice,
    is_active: is_active !== undefined ? Boolean(is_active) : true
  });

  res.status(201).json(product);
});

// GET /products/products/:id/
productsRouter.get(['/products/:id', '/products/:id/'], requireAuth, (req: AuthenticatedRequest, res: Response): void => {
  const id = parseInt(req.params.id, 10);
  if (isNaN(id)) {
    res.status(404).json({ detail: 'Not found.' });
    return;
  }

  const product = store.getProduct(id);
  if (!product) {
    res.status(404).json({ detail: 'Not found.' });
    return;
  }

  res.json(product);
});

// PUT & PATCH /products/products/:id/
productsRouter.all(['/products/:id', '/products/:id/'], requireAuth, (req: AuthenticatedRequest, res: Response, next): void => {
  if (req.method !== 'PUT' && req.method !== 'PATCH') {
    next();
    return;
  }

  const id = parseInt(req.params.id, 10);
  if (isNaN(id)) {
    res.status(404).json({ detail: 'Not found.' });
    return;
  }

  const { name, category, description, price, is_active } = req.body || {};

  if (name !== undefined && (!name || typeof name !== 'string' || !name.trim())) {
    res.status(400).json({ name: ['This field may not be blank.'] });
    return;
  }

  let parsedCat: number | undefined;
  if (category !== undefined) {
    parsedCat = parseInt(category, 10);
    if (isNaN(parsedCat) || !store.getCategory(parsedCat)) {
      res.status(400).json({ category: [`Invalid pk "${category}" - object does not exist.`] });
      return;
    }
  }

  let numPrice: number | undefined;
  if (price !== undefined) {
    numPrice = parseFloat(price);
    if (isNaN(numPrice) || numPrice < 0) {
      res.status(400).json({ price: ['A valid number is required.'] });
      return;
    }
  }

  const updated = store.updateProduct(id, {
    name: name?.trim(),
    category: parsedCat,
    description,
    price: numPrice,
    is_active: is_active !== undefined ? Boolean(is_active) : undefined
  });

  if (!updated) {
    res.status(404).json({ detail: 'Not found.' });
    return;
  }

  res.json(updated);
});

// DELETE /products/products/:id/
productsRouter.delete(['/products/:id', '/products/:id/'], requireAuth, (req: AuthenticatedRequest, res: Response): void => {
  const id = parseInt(req.params.id, 10);
  if (isNaN(id)) {
    res.status(404).json({ detail: 'Not found.' });
    return;
  }

  const deleted = store.deleteProduct(id);
  if (!deleted) {
    res.status(404).json({ detail: 'Not found.' });
    return;
  }

  res.status(204).send();
});


// ==========================================
// PRECIO FINAL FACADE (FinalPriceFacadeView)
// ==========================================

// GET /products/precio-final/:id/
productsRouter.get(['/precio-final/:id', '/precio-final/:id/'], requireAuth, (req: AuthenticatedRequest, res: Response): void => {
  const id = parseInt(req.params.id, 10);
  if (isNaN(id)) {
    res.status(404).json({ error: 'Producto no encontrado' });
    return;
  }

  const product = store.getProduct(id);
  if (!product) {
    res.status(404).json({ error: 'Producto no encontrado' });
    return;
  }

  const result = FinalPriceFacade.calculateFinalPrice(product);
  res.json(result);
});
