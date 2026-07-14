import * as productRepository from '../repositories/product.repository';
import { NotFoundError } from '../errors';
import type { Product } from '../types/product';
import type { CreateProductInput, UpdateProductInput } from '../validators/product.validators';

/**
 * Product business logic.
 *
 * Most methods below are fully implemented and serve as worked examples of the
 * conventions used across the codebase — study them before starting Task A. The
 * `updateProduct` method is intentionally left unimplemented for you to complete.
 */

export function createProduct(input: CreateProductInput): Product {
  return productRepository.create(input);
}

export function getProductById(id: number): Product {
  const product = productRepository.findById(id);
  if (!product) {
    throw new NotFoundError(`Product ${id} not found`);
  }
  return product;
}

export function listProducts(): Product[] {
  return productRepository.findAll();
}

export function searchProducts(query: string): Product[] {
  return productRepository.search(query);
}

export function deleteProduct(id: number): void {
  const deleted = productRepository.deleteById(id);
  if (!deleted) {
    throw new NotFoundError(`Product ${id} not found`);
  }
}
// task A 
export function updateProduct(id: number, input: UpdateProductInput): Product {
  // Check if product exists
  const existingProduct = productRepository.findById(id);
  if (!existingProduct) {
    throw new NotFoundError(`Product ${id} not found`);
  }

  // Build update object with only provided fields
  const updateData: Partial<Product> = {};
  
  if (input.name !== undefined) {
    updateData.name = input.name;
  }
  if (input.price !== undefined) {
    updateData.price = input.price;
  }
  if (input.stock !== undefined) {
    updateData.stock = input.stock;
  }

  // Update and return
  return productRepository.update(id, updateData);
}

export function adjustStock(id: number, delta: number, reason: string): Product {
  // Check if product exists
  //task 2 (2)
  const product = productRepository.findById(id);
  if (!product) {
    throw new NotFoundError(`Product ${id} not found`);
  }

  // Calculate new stock
  const newStock = product.stock + delta;
//taskb (3)
  // Check if stock would go negative
  if (newStock < 0) {
    throw new Error('INSUFFICIENT_STOCK');
  }

  // Update stock
  return productRepository.update(id, { stock: newStock });
}