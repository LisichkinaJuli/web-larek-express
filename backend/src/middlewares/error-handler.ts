import { Request, Response, NextFunction } from 'express';
import { MulterError } from 'multer';

interface ICustomError extends Error {
  statusCode?: number;
}

const errorHandler = (
  err: ICustomError,
  _req: Request,
  res: Response,
  _next: NextFunction,
) => {
  if (err instanceof MulterError) {
    return res.status(400).send({
      message: err.message,
    });
  }

  const { statusCode = 500, message } = err;

  return res.status(statusCode).send({
    message: statusCode === 500
      ? 'На сервере произошла ошибка'
      : message,
  });
};

export default errorHandler;
