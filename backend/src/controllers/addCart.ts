import { Response, NextFunction } from "express";
import cartModel from "../models/cartModel";
import appError from "../utils/appError";
import productModel from "../models/productModel";
import mergeCart from "./mergeCart";
import { REMOVED_PRODUCT_SLUGS } from "../constants/catalog";

/**
 * @desc Add a product to the cart
 * @route POST /api/v1/cart/add
 * @access Public
 */

const addToCart = async (
  req: any,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { productId, quantity, options } = req.body;
    const userId = req.user?.id;
    const sessionId = req.sessionID;

    if (!productId || !quantity) {
      return next(new appError("Product ID and quantity are required", 400));
    }

    const productItem = await productModel.findById(productId);
    if (!productItem || REMOVED_PRODUCT_SLUGS.includes(productItem.slug)) {
      return next(new appError("Product not found", 404));
    }

    if (quantity > productItem.stock) {
      return next(new appError("Insufficient stock", 400));
    }

    const finalPrice =
      productItem.discountPrice && productItem.discountPrice < productItem.price
        ? productItem.discountPrice
        : productItem.price;

    let cart;
    if (userId) {
      await mergeCart(sessionId, userId);
      cart = await cartModel.findOne({ user: userId });
    } else if (sessionId) {
      cart = await cartModel.findOne({ sessionId: sessionId });
    }

    if (!cart) {
      try {
        cart = await cartModel.create({
          user: userId || undefined,
          sessionId: sessionId || undefined,
          items: [
            {
              product: productId,
              quantity: quantity,
              price: finalPrice,
              options: options || [],
              shop: productItem.shop,
            },
          ],
          totalPrice: finalPrice * quantity,
        });

        await cart.populate([
          {
            path: "items.product",
            select: "name price discountPrice images stock",
          },
          {
            path: "items.shop",
            select: "name slug orderMethod",
          },
        ]);

        res.status(200).json({
          status: "success",
          message: "Product added to cart successfully",
          data: cart,
        });
        return;
      } catch (err: any) {
        if (err.code === 11000) {
          if (userId) {
            cart = await cartModel.findOne({ user: userId });
          }
          if (!cart && sessionId) {
            cart = await cartModel.findOne({ sessionId: sessionId });
          }
          if (!cart) throw err;
        } else {
          throw err;
        }
      }
    }

    const existingItemIndex = cart.items.findIndex((item: any) => {
      const existingProductId = item.product?._id
        ? item.product._id.toString()
        : item.product?.toString();
      return existingProductId === productId.toString();
    });

    if (existingItemIndex > -1) {
      const newQuantity = cart.items[existingItemIndex].quantity + quantity;
      if (newQuantity > productItem.stock) {
        return next(new appError("Insufficient stock", 400));
      }

      cart.items[existingItemIndex].quantity = newQuantity;
      cart.items[existingItemIndex].price = finalPrice;
    } else {
      cart.items.push({
        product: productId,
        quantity: quantity,
        price: finalPrice,
        options: options || [],
        shop: productItem.shop,
      });
    }

    cart.totalPrice = cart.items.reduce(
      (total, item) => total + item.quantity * item.price,
      0,
    );

    await cart.save();

    await cart.populate([
      {
        path: "items.product",
        select: "name price discountPrice images stock",
      },
      {
        path: "items.shop",
        select: "name slug orderMethod",
      },
    ]);

    res.status(200).json({
      status: "success",
      message: "Product added to cart successfully",
      data: cart,
    });
  } catch (error) {
    next(error);
  }
};

export default addToCart;
