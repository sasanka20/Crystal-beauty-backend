import Product from "../models/product.js";
import { getLoginUserFromRequest, isAdmin } from "./userController.js";


export async function getProducts(req, res) {
    try {
        const admin = await isAdmin(req);
        if (admin) {
            const products = await Product.find();
            res.json(products);
        } else {
            const products = await Product.find({ isAvilable: true });
            res.json(products);
        }
    } catch (err) {
        res.status(500).json({ message: "Error retrieving products" });
    }
}
export async function saveProduct(req, res) {
    const user = await getLoginUserFromRequest(req);
    if (!user || user.role !== "admin") {
        res.status(403).json({ message: "Access denied. Admins only." });
        return;
    }

    console.log(req.body);
    const product = new Product({
        ...req.body
    });
    product.save().then(() => {
        res.json({ message: 'Product saved successfully' });
    }).catch((err) => {
        res.json({ message: 'Error saving product' });
    });
}
export async function deleteProduct(req, res) {
    const admin = await isAdmin(req);
    if (!admin) {
        res.status(403).json({
            message: 'You are not authorized to delete a product',
        });
        return;
    }
    try {
        await Product.deleteOne({ productId: req.params.productId });
        res.json({
            message: "Product deleted successfully"
        });
    } catch (err) {
        res.status(500).json({
            message: "Error deleting product",
            error: err
        });
    }
}
export async function updateProduct(req, res) {
    const admin = await isAdmin(req);
    if (!admin) {
        res.status(403).json({
            message: 'You are not authorized to update a product',
        });
        return;
    }
    try {
        await Product.updateOne({ productId: req.params.productId }, { $set: req.body });
        res.json({
            message: "Product updated successfully"
        });
    } catch (err) {
        res.status(500).json({
            message: "Error updating product",
            error: err
        });
    }
}
export async function getProductById(req, res) {
    const productId = req.params.productId;
    try {
        const product = await Product.findOne({ productId: productId });

        if (product == null) {
            res.status(404).json({
                message: "product not found"
            });
            return;
        }

        const admin = await isAdmin(req);
        if (admin) {
            // Admins can see all products
            res.json(product);
        } else {
            // Others can only see available products
            if (product.isAvilable) {
                res.json(product);
            } else {
                res.status(404).json({
                    message: "product not found"
                });
            }
        }
    } catch (err) {
        res.status(500).json({
            message: "Internal Server Error",
            error: err
        });
    }
}