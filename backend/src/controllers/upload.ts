import { Request, Response, NextFunction } from 'express';
import BadRequestError from '../errors/bad-request-error';

const uploadFile = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    if (!req.file) {
      return next(new BadRequestError('Файл не был загружен'));
    }

    return res.status(201).send({
      fileName: `/images/${req.file.filename}`,
      originalName: req.file.originalname,
    });
  } catch (err) {
    return next(err);
  }
};

export default uploadFile;
