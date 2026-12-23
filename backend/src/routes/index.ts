import { Router } from 'express';
import productRouter from './product';
import orderRouter from './order';
import NotFoundError from '../errors/not-found-error';
import authRouter from './auth';
import auth from '../middlewares/auth';
import uploadRouter from './upload';

const router = Router();

router.use('/auth', authRouter);
router.use('/product', productRouter);
router.use('/order', orderRouter);
router.use('/upload', auth, uploadRouter);

router.use((_req, _res, next) => {
  next(new NotFoundError('Маршрут не найден'));
});

export default router;
