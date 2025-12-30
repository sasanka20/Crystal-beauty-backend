import express from 'express';
import { createOrder } from '../Controllers/orderController.js';

const orderRouter = express.Router();
orderRouter.get("/", createOrder) 
export default orderRouter;