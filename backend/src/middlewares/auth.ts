import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { ACCESS_TOKEN } from '../config';
import UnauthorizedError from '../errors/unauthorized-error';

interface IJwtPayload {
  _id: string;
}

const auth = (req: Request, res: Response, next: NextFunction) => {
  const { authorization } = req.headers;

  if (!authorization || !authorization.startsWith('Bearer ')) {
    return next(new UnauthorizedError('Необходима авторизация'));
  }

  const token = authorization.replace('Bearer ', '');

  try {
    const payload = jwt.verify(token, ACCESS_TOKEN.secret) as IJwtPayload;
    res.locals.user = payload;
    return next();
  } catch (_err) {
    return next(new UnauthorizedError('Невалидный или просроченный токен'));
  }
};

export default auth;
