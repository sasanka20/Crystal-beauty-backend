import express from 'express';
import bodyParser from 'body-parser';
import mongoose from 'mongoose';
import productRouter from './routes/productRouts.js';
import userRouter from './routes/userRouter.js';
import orderRouter from './routes/orderRoutes.js';
import jwt from 'jsonwebtoken';
import e from 'express';

const app = express();
app.use(bodyParser.json());
app.use(
    (req, res, next) => {
       const tokenString = req.headers["authorization"];
       let token = null;
       if (tokenString != null) {
           token = tokenString.replace("Bearer ", "")

           jwt.verify(
               token,
               "cbc-batch05-secret-key",
                (err, decoded) => {
                     if (decoded != null) {
                        req.userData = decoded;
                        next();
                    }else {
                        console.log("Invalid token");
                        res.status(403).json(
                            {
                                message: "Invalid token"
                            }
                        );
                        }  
                }
            );
         } else {
            next();
         }
    
    }
);

mongoose.connect('mongodb+srv://admin:123@cluster0.6oe03qp.mongodb.net/?appName=Cluster0').then(() => {
    console.log('Connected to MongoDB');
}).catch(() => {
    console.error('Error connecting to MongoDB');
});

//mongodb+srv://admin:123@cluster0.6oe03qp.mongodb.net/?appName=Cluster0
app.get('/', (req, res) => {
    console.log(req.body)
});



app.use('/products', productRouter);
app.use('/users', userRouter);
app.use('/order', orderRouter);

app.listen(5000, () => {
    console.log('Server is running on 5000');
})