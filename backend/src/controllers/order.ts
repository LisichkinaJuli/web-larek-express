import { Request, Response, NextFunction } from 'express';
import { faker } from '@faker-js/faker';
import mongoose from 'mongoose';
import Product from '../models/product';
import BadRequestError from '../errors/bad-request-error';

const createOrder = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const {
      payment,
      email,
      phone,
      address,
      total,
      items,
    } = req.body;

    if (!payment || !['card', 'online'].includes(payment)) {
      return next(new BadRequestError('Некорректный способ оплаты'));
    }
    if (!email || !phone || !address) {
      return next(new BadRequestError('Не заполнены контактные данные или адрес'));
    }
    if (!Array.isArray(items) || items.length === 0) {
      return next(new BadRequestError('Корзина пуста или передан некорректный список товаров'));
    }
    if (typeof total !== 'number') {
      return next(new BadRequestError('Некорректная итоговая сумма'));
    }

    const hasInvalidId = items.some((id) => !mongoose.Types.ObjectId.isValid(id));
    if (hasInvalidId) {
      return next(new BadRequestError('Передан некорректный ID товара'));
    }

    const products = await Product.find({ _id: { $in: items } });

    let calculatedTotal = 0;
    let validationError: string | null = null;

    items.forEach((itemId) => {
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
