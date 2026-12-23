import dotenv from 'dotenv';
import { CookieOptions } from 'express';
import ms from 'ms';
import path from 'path';

dotenv.config();
export const PORT = process.env.PORT || 3000;
export const DB_ADDRESS = process.env.DB_ADDRESS || 'mongodb://127.0.0.1:27017/weblarek';
export const ORIGIN_ALLOW = process.env.ORIGIN_ALLOW || 'http://localhost:5173';

export const ACCESS_TOKEN = {
  secret: process.env.AUTH_ACCESS_TOKEN_SECRET || 'secret-access-key',
  expiry: process.env.AUTH_ACCESS_TOKEN_EXPIRY || '10m',
};

export const REFRESH_TOKEN = {
  secret: process.env.AUTH_REFRESH_TOKEN_SECRET || 'secret-refresh-key',
  expiry: process.env.AUTH_REFRESH_TOKEN_EXPIRY || '7d',
  cookie: {
    name: 'refreshToken',
    options: {
      httpOnly: true,
      sameSite: 'lax',
      secure: false,
      maxAge: ms((process.env.AUTH_REFRESH_TOKEN_EXPIRY || '7d') as ms.StringValue),
      path: '/',
    } as CookieOptions,
  },
};

export const UPLOAD_PATH_TEMP = path.join(__dirname, 'public', process.env.UPLOAD_PATH_TEMP || 'temp');
export const UPLOAD_PATH = path.join(__dirname, 'public', process.env.UPLOAD_PATH || 'images');
