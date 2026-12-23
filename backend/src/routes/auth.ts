import { Router } from 'express';
import {
  register,
  login,
  getCurrentUser,
  refreshAccessToken,
  logout,
} from '../controllers/auth';
import { validateUserRegister, validateUserLogin } from '../middlewares/validations';
import auth from '../middlewares/auth';

const authRouter = Router();

authRouter.post('/register', validateUserRegister, register);
authRouter.post('/login', validateUserLogin, login);
authRouter.get('/token', refreshAccessToken);
authRouter.get('/logout', logout);
authRouter.get('/user', auth, getCurrentUser);

export default authRouter;
