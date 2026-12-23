import fs from 'fs';
import path from 'path';
import { Request, Response, NextFunction } from 'express';
import { Error as MongooseError } from 'mongoose';
import Product from '../models/product';
import { UPLOAD_PATH, UPLOAD_PATH_TEMP } from '../config';
import BadRequestError from '../errors/bad-request-error';
import ConflictError from '../errors/conflict-error';
import NotFoundError from '../errors/not-found-error';

// Вспомогательная функция перемещения файла из temp в images
const moveImageFromTemp = async (fileName: string) => {
  const baseName = path.basename(fileName);
  const tempFilePath = path.join(UPLOAD_PATH_TEMP, baseName);
  const targetFilePath = path.join(UPLOAD_PATH, baseName);

  if (fs.existsSync(tempFilePath)) {
    await fs.promises.rename(tempFilePath, targetFilePath);
  }
};

export const getProducts = async (
  _req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const products = await Product.find({});
    return res.send({
      items: products,
      total: products.length,
    });
  } catch (err) {
    return next(err);
  }
};

export const createProduct = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const {
      title,
      image,
      category,
      description,
      price,
    } = req.body;

    if (image && image.fileName) {
      await moveImageFromTemp(image.fileName);
    }

    const newProduct = await Product.create({
      title,
      image,
      category,
      description,
      price,
    });

    return res.status(201).send(newProduct);
  } catch (err) {
    if (err instanceof MongooseError.ValidationError) {
      return next(new BadRequestError(err.message));
    }
    if (err instanceof Error && err.message.includes('E11000')) {
      return next(new ConflictError('Товар с таким названием уже существует'));
    }
    return next(err);
  }
};

export const updateProduct = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { productId } = req.params;
    const {
      title,
      image,
      category,
      description,
      price,
    } = req.body;

    if (image && image.fileName) {
      await moveImageFromTemp(image.fileName);
    }

    const updatedProduct = await Product.findByIdAndUpdate(
      productId,
      {
        title,
        image,
        category,
        description,
        price,
      },
      { new: true, runValidators: true },
    );

    if (!updatedProduct) {
      return next(new NotFoundError('Товар не найден'));
    }

    return res.send(updatedProduct);
  } catch (err) {
    if (err instanceof MongooseError.ValidationError || err instanceof MongooseError.CastError) {
      return next(new BadRequestError(err.message));
    }
    if (err instanceof Error && err.message.includes('E11000')) {
      return next(new ConflictError('Товар с таким названием уже существует'));
    }
    return next(err);
  }
};

export const deleteProduct = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { productId } = req.params;
    const deletedProduct = await Product.findByIdAndDelete(productId);

    if (!deletedProduct) {
      return next(new NotFoundError('Товар не найден'));
    }

    return res.send(deletedProduct);
  } catch (err) {
    if (err instanceof MongooseError.CastError) {
      return next(new BadRequestError('Некорректный ID товара'));
    }
    return next(err);
  }
};
