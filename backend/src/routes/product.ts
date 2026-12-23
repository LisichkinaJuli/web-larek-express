import { Router } from 'express';
import {
  getProducts,
  createProduct,
  updateProduct,
  deleteProduct,
} from '../controllers/products';
import {
  validateProductBody,
  validateProductId,
  validateProductUpdateBody,
} from '../middlewares/validations';
import auth from '../middlewares/auth';

const productRouter = Router();

productRouter.get('/', getProducts);
productRouter.post('/', auth, validateProductBody, createProduct);
productRouter.patch('/:productId', auth, validateProductId, validateProductUpdateBody, updateProduct);
productRouter.delete('/:productId', auth, validateProductId, deleteProduct);

export default productRouter;
