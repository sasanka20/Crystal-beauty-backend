import express from 'express';
import { createUsers, loginUsers,isAdmin } from '../Controllers/userController.js';

const userRouter = express.Router();

userRouter.post('/',createUsers ) 
userRouter.post('/login',loginUsers )
export default userRouter;