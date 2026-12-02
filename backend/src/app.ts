import path from 'path';
import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import { errors } from 'celebrate';
import { PORT, DB_ADDRESS, ORIGIN_ALLOW } from './config';
import routes from './routes';
import { requestLogger, errorLogger } from './middlewares/logger';
import errorHandler from './middlewares/error-handler';

const app = express();

app.use(cors({
  origin: ORIGIN_ALLOW,
  credentials: true,
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Раздача статических файлов (картинок)
app.use(express.static(path.join(__dirname, 'public')));

// Логгер запросов
app.use(requestLogger);

// Все роуты приложения (включая 404)
app.use(routes);

// Логгер ошибок
app.use(errorLogger);

// Обработчики ошибок
app.use(errors());
app.use(errorHandler);

/* eslint-disable no-console */
mongoose.connect(DB_ADDRESS)
  .then(() => {
    console.log('Успешное подключение к MongoDB');
    app.listen(PORT, () => {
      console.log(`Сервер запущен на порту ${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Ошибка подключения к MongoDB:', err);
  });
/* eslint-enable no-console */
