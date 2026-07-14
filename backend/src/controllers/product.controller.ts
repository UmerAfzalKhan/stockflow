import type { Request, Response, NextFunction } from 'express';
import * as productService from '../services/product.service';
import { NotFoundError } from '../errors';

/**
 * HTTP layer for products. Mirrors the customer controller. The list endpoint
 * dispatches to search when a `?search=` query string is provided.
 */

export function createProduct(req: Request, res: Response): void {
  const product = productService.createProduct(req.body);
  res.status(201).json(product);
}

export function listProducts(req: Request, res: Response): void {
  const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';
  const products = search ? productService.searchProducts(search) : productService.listProducts();
  res.json(products);
}

export function getProduct(req: Request, res: Response): void {
  const product = productService.getProductById(Number(req.params.id));
  res.json(product);
}

export function updateProduct(req: Request, res: Response): void {
  const product = productService.updateProduct(Number(req.params.id), req.body);
  res.json(product);
}

export function deleteProduct(req: Request, res: Response): void {
  productService.deleteProduct(Number(req.params.id));
  res.status(204).send();
}

export function adjustStock(req: Request, res: Response, next: NextFunction): void {
  try {
    const id = Number(req.params.id);
    const { delta, reason } = req.body;

    // Validate delta is non-zero
    if (delta === 0) {
      res.status(400).json({
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Delta must be a non-zero integer',
          fields: { delta: 'Delta must be non-zero' }
        }
      });
      return;
    }

    // Validate reason 
    //task b (1)
    if (!reason || reason.length < 3 || reason.length > 200) {
      res.status(400).json({
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Reason must be between 3 and 200 characters',
          fields: { reason: 'Reason must be between 3 and 200 characters' }
        }
      });
      return;
    }

    const updatedProduct = productService.adjustStock(id, delta, reason);
    res.json(updatedProduct);//task b (3)
  } catch (error: any) {
    if (error.message === 'INSUFFICIENT_STOCK') {
      res.status(400).json({
        error: {
          code: 'INSUFFICIENT_STOCK',
          message: 'Stock cannot go below zero'
        }
      });
      return;
    }
    if (error instanceof NotFoundError) {
      res.status(404).json({
        error: {
          code: 'NOT_FOUND',
          message: error.message
        }
      });
      return;
    }
    next(error);
  }
}