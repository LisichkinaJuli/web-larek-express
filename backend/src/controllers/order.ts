import { Request, Response, NextFunction } from 'express';
import { faker } from '@faker-js/faker';
import Product from '../models/product';
import BadRequestError from '../errors/bad-request-error';

const createOrder = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { total, items } = req.body;

    // Поиск товаров в базе данных
    const products = await Product.find({ _id: { $in: items } });

    let calculatedTotal = 0;
    let validationError: string | null = null;

    items.forEach((itemId: string) => {
      if (validationError) return;

      const product = products.find((p) => p._id.toString() === itemId);

      if (!product) {
        validationError = `Товар с ID ${itemId} не найден`;
        return;
      }

      if (product.price === null || product.price === undefined) {
        validationError = `Товар "${product.title}" не продаётся`;
        return;
      }

      calculatedTotal += product.price;
    });

    if (validationError) {
      return next(new BadRequestError(validationError));
    }

    if (calculatedTotal !== total) {
      return next(new BadRequestError('Неверная сумма заказа'));
    }

    return res.status(200).send({
      id: faker.string.uuid(),
      total: calculatedTotal,
    });
  } catch (err) {
    return next(err);
  }
};

export default createOrder;
