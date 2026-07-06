import { Router } from 'express';
import * as productController from '../controllers/product.controller';
import { validateRequest } from '../middleware/validateRequest';
import { idParamSchema } from '../validators/common.validators';
import { createProductSchema, updateProductSchema } from '../validators/product.validators';
import { adjustStockSchema } from '../validators/stock.validators';

export const productRouter = Router();

productRouter.get('/', productController.listProducts);
productRouter.post('/', validateRequest(createProductSchema), productController.createProduct);
productRouter.get('/:id', validateRequest(idParamSchema, 'params'), productController.getProduct);
productRouter.patch(
  '/:id',
  validateRequest(idParamSchema, 'params'),
  validateRequest(updateProductSchema, 'body'),
  productController.updateProduct,
);
productRouter.delete(
  '/:id',
  validateRequest(idParamSchema, 'params'),
  productController.deleteProduct,
);

productRouter.post(
  '/:id/adjust-stock',
  validateRequest(idParamSchema, 'params'),
  validateRequest(adjustStockSchema, 'body'),
  productController.adjustStock,
);