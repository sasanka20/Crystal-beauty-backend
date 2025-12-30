import Order from "../models/order.js";
import { getLoginUserFromRequest } from "./userController.js";
import Product from "../models/product.js";

export async function createOrder(req, res) {
    // Always extract user from token for this request
    let user = req.user;
    if (!user) {
        user = await getLoginUserFromRequest(req);
        req.user = user;
    }
    if (!user) {
        res.status(403).json({ message: "Login required to create order" });
        return;
    }
    // add current user name if not provided
    const orderInfo = req.body;
    if (!orderInfo.name) {
        orderInfo.name = user.firstName + " " + user.lastName;
    }
    if (!orderInfo.email) {
        orderInfo.email = user.email;
    }
    

    // order id generate
    let orderId = "CBC00001";
    const lastOrder = await Order.find().sort({ date: -1 }).limit(1);
    if (lastOrder.length > 0) {
        const lastOrderId = lastOrder[0].orderId;
        const lastOrderNumberString = lastOrderId.replace("CBC", "");
        const lastOrderNumber = parseInt(lastOrderNumberString);
        const newOrderNumber = lastOrderNumber + 1;
        const newOrderNumberString = String(newOrderNumber).padStart(5, '0');
        orderId = "CBC" + newOrderNumberString;
    }
        try {
        let total = 0;
        let labelledTotal = 0;
        const products = [];

        for (let i = 0; i < orderInfo.products.length; i++) {
            const item = await Product.findOne({ productId: orderInfo.products[i].productId });
            if (item == null) {
                res.status(404).json({
                    message: "Product with productId " + orderInfo.products[i].productId + " not found"
                });
                return;
            }
            if (item.isAvailable === false) {
                res.status(404).json({
                    message: "Product with productId " + orderInfo.products[i].productId + " is not available right now!"
                });
                return;
            }
            // Get labelledPrice from orderInfo if provided, else from DB, else 0
            let labelledPrice = 0;
            if (
                orderInfo.products[i].labelledPrice !== undefined &&
                !isNaN(Number(orderInfo.products[i].labelledPrice))
            ) {
                labelledPrice = Number(orderInfo.products[i].labelledPrice);
            } else if (item.labelledPrice !== undefined && !isNaN(Number(item.labelledPrice))) {
                labelledPrice = Number(item.labelledPrice);
            }

            const price = Number(item.price) || 0;
            const qty = Number(orderInfo.products[i].qty) || 0;

            products[i] = {
                productInfo: {
                    productId: item.productId,
                    name: item.name,
                    altNames: item.altNames,
                    description: item.description,
                    images: item.images,
                    labelledPrice: labelledPrice,
                    price: price
                },
                quantity: qty
            };
            total += price * qty;
            labelledTotal += labelledPrice * qty;
        }

        const order = new Order({
            orderId: orderId,
            email: req.user.email,
            name: orderInfo.name,
            address: orderInfo.address,
            total: total,
            phone: orderInfo.phone,
            products: products,
            labelledTotal: labelledTotal
        });
        const createdOrder = await order.save();
        res.json({
            message: "Order created successfully",
            order: createdOrder
        });
    } catch (err) {
        res.status(500).json({
            message: "Failed to create order",
            error: err.message || err
        });
    }
}