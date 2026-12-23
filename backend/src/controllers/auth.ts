import { Request, Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import mongoose, { Error as MongooseError } from 'mongoose';
import User from '../models/user';
import { ACCESS_TOKEN, REFRESH_TOKEN } from '../config';
import BadRequestError from '../errors/bad-request-error';
import UnauthorizedError from '../errors/unauthorized-error';
import NotFoundError from '../errors/not-found-error';
import ConflictError from '../errors/conflict-error';

interface IJwtPayload {
  _id: string;
}

const generateTokens = (userId: string) => {
  const accessToken = jwt.sign(
    { _id: userId },
    ACCESS_TOKEN.secret,
    { expiresIn: ACCESS_TOKEN.expiry as jwt.SignOptions['expiresIn'] },
  );
  const refreshToken = jwt.sign(
    { _id: userId },
    REFRESH_TOKEN.secret,
    { expiresIn: REFRESH_TOKEN.expiry as jwt.SignOptions['expiresIn'] },
  );
  return { accessToken, refreshToken };
};

export const register = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { name, email, password } = req.body;

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({
      name,
      email,
      password: hashedPassword,
    });

    const userId = user._id.toString();
    const { accessToken, refreshToken } = generateTokens(userId);

    const userWithTokens = await User.findById(userId).select('+tokens');
    if (userWithTokens) {
      userWithTokens.tokens.push({ token: refreshToken });
      await userWithTokens.save();
    }

    res.cookie(REFRESH_TOKEN.cookie.name, refreshToken, REFRESH_TOKEN.cookie.options);

    return res.status(201).send({
      user: {
        email: user.email,
        name: user.name,
      },
      success: true,
      accessToken,
    });
  } catch (err) {
    if (err instanceof MongooseError.ValidationError) {
      return next(new BadRequestError(err.message));
    }
    if (err instanceof Error && err.message.includes('E11000')) {
      return next(new ConflictError('Пользователь с таким email уже существует'));
    }
    return next(err);
  }
};

export const login = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email }).select('+password +tokens');
    if (!user) {
      return next(new UnauthorizedError('Неправильные почта или пароль'));
    }

    const isPasswordMatched = await bcrypt.compare(password, user.password);
    if (!isPasswordMatched) {
      return next(new UnauthorizedError('Неправильные почта или пароль'));
    }

    const userId = user._id.toString();
    const { accessToken, refreshToken } = generateTokens(userId);

    user.tokens.push({ token: refreshToken });
    await user.save();

    res.cookie(REFRESH_TOKEN.cookie.name, refreshToken, REFRESH_TOKEN.cookie.options);

    return res.send({
      user: {
        email: user.email,
        name: user.name,
      },
      success: true,
      accessToken,
    });
  } catch (err) {
    return next(err);
  }
};

export const getCurrentUser = async (
  _req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const userId = res.locals.user?._id;
    const user = await User.findById(userId);

    if (!user) {
      return next(new NotFoundError('Пользователь не найден'));
    }

    return res.send({
      user: {
        email: user.email,
        name: user.name,
      },
      success: true,
    });
  } catch (err) {
    return next(err);
  }
};

export const refreshAccessToken = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const incomingRefreshToken = req.cookies?.[REFRESH_TOKEN.cookie.name];
    if (!incomingRefreshToken) {
      return next(new UnauthorizedError('Отсутствует refresh-токен'));
    }

    let payload: IJwtPayload;
    try {
      payload = jwt.verify(incomingRefreshToken, REFRESH_TOKEN.secret) as IJwtPayload;
    } catch (_err) {
      return next(new UnauthorizedError('Невалидный или просроченный refresh-токен'));
    }

    const user = await User.findById(payload._id).select('+tokens');
    if (!user) {
      return next(new NotFoundError('Пользователь не найден'));
    }

    const tokenExists = user.tokens.some((t) => t.token === incomingRefreshToken);
    if (!tokenExists) {
      return next(new UnauthorizedError('Токен недействителен'));
    }

    const userId = user._id.toString();
    const { accessToken, refreshToken } = generateTokens(userId);

    user.tokens = user.tokens.filter((t) => t.token !== incomingRefreshToken);
    user.tokens.push({ token: refreshToken });
    await user.save();

    res.cookie(REFRESH_TOKEN.cookie.name, refreshToken, REFRESH_TOKEN.cookie.options);

    return res.send({
      user: {
        email: user.email,
        name: user.name,
      },
      success: true,
      accessToken,
    });
  } catch (err) {
    return next(err);
  }
};

export const logout = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const incomingRefreshToken = req.cookies?.[REFRESH_TOKEN.cookie.name];
    if (!incomingRefreshToken) {
      return next(new UnauthorizedError('Отсутствует refresh-токен'));
    }

    let payload: IJwtPayload;
    try {
      payload = jwt.verify(incomingRefreshToken, REFRESH_TOKEN.secret) as IJwtPayload;
    } catch (_err) {
      return next(new UnauthorizedError('Невалидный или просроченный токен'));
    }

    if (!mongoose.Types.ObjectId.isValid(payload._id)) {
      return next(new BadRequestError('Некорректный ID пользователя'));
    }

    const user = await User.findById(payload._id).select('+tokens');
    if (!user) {
      return next(new NotFoundError('Пользователь не найден'));
    }

    user.tokens = user.tokens.filter((t) => t.token !== incomingRefreshToken);
    await user.save();

    res.clearCookie(REFRESH_TOKEN.cookie.name, {
      ...REFRESH_TOKEN.cookie.options,
      maxAge: 0,
    });

    return res.send({
      success: true,
    });
  } catch (err) {
    return next(err);
  }
};
