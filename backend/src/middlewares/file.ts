import { Request, Express } from 'express';
import multer, { FileFilterCallback } from 'multer';
import { extname } from 'path';
import { faker } from '@faker-js/faker';
import { UPLOAD_PATH_TEMP } from '../config';
import BadRequestError from '../errors/bad-request-error';

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, UPLOAD_PATH_TEMP);
  },
  filename: (_req, file, cb) => {
    const uniqueName = `${faker.string.uuid()}${extname(file.originalname)}`;
    cb(null, uniqueName);
  },
});

const allowedTypes = [
  'image/png',
  'image/jpg',
  'image/jpeg',
  'image/gif',
  'image/svg+xml',
];

const fileFilter = (
  _req: Request,
  file: Express.Multer.File,
  cb: FileFilterCallback,
) => {
  if (!allowedTypes.includes(file.mimetype)) {
    return cb(new BadRequestError('Недопустимый формат файла. Разрешены только изображения'));
  }
  return cb(null, true);
};

const fileMiddleware = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // Лимит 10 МБ
  fileFilter,
});

export default fileMiddleware;
