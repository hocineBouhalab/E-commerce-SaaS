import { Response, NextFunction } from "express";
import cartModel from "../models/cartModel";
import productModel from "../models/productModel";
import appError from "../utils/appError";

const getCart = async (req: any, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.id;
    const sessionId = req.sessionID;

    let cart;
    if (userId) {
      cart = await cartModel
        .findOne({ user: userId })
        .populate({
          path: "items.product",
          select: "name price discountPrice images stock",
        })
        .populate("items.shop", "orderMethod name");
    } else if (sessionId) {
      cart = await cartModel
        .findOne({ sessionId: sessionId })
        .populate({
          path: "items.product",
          select: "name price discountPrice images stock",
        })
        .populate("items.shop", "orderMethod name");
    }

    if (!cart) {
      res.status(200).json({
        status: "success",
        cartLength: 0,
        data: {
          cart: {
            items: [],
            totalPrice: 0,
          },
        },
      });
      return;
    }

    // Filter out any orphaned items where the product was deleted
    const initialCount = cart.items.length;
    cart.items = cart.items.filter(
      (item: any) => item.product !== null && item.product !== undefined
    );

    if (cart.items.length !== initialCount) {
      cart.totalPrice = cart.items.reduce(
        (total: number, item: any) =>
          total +
          ((item.product?.discountPrice || item.product?.price || item.price || 0) * (item.quantity || 1)),
        0
      );
      await cartModel.updateOne(
        { _id: cart._id },
        { items: cart.items, totalPrice: cart.totalPrice }
      );
    }

    res.status(200).json({
      status: "success",
      cartLength: cart.items.length,
      data: {
        cart,
      },
    });
  } catch (error) {
    next(error);
  }
};

const removeFromCart = async (req: any, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.id;
    const sessionId = req.sessionID;
    const productId = req.params.id;

    if (!productId) {
      return next(new appError("Product ID is required", 400));
    }

    const query = userId ? { user: userId } : { sessionId: sessionId };
    const cart = await cartModel.findOne(query);

    if (!cart) {
      return next(new appError("Cart not found", 404));
    }

    // Filter out the target item using clean string comparison
    cart.items = cart.items.filter((item: any) => {
      const existingProdId = item.product?._id
        ? item.product._id.toString()
        : item.product?.toString();
      return existingProdId !== productId.toString();
    });

    cart.totalPrice = cart.items.reduce(
      (total: number, item: any) => total + (item.price || 0) * (item.quantity || 1),
      0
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
      message: "Product removed from cart successfully",
      data: {
        cart,
      },
    });
  } catch (error) {
    next(error);
  }
};

const updateCartItemQuantity = async (
  req: any,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = req.user?.id;
    const sessionId = req.sessionID;
    const { action, productId } = req.body;

    if (!["increase", "decrease"].includes(action) || !productId) {
      return next(new appError("Action and productId are required", 400));
    }

    const query = userId ? { user: userId } : { sessionId: sessionId };
    const cart = await cartModel.findOne(query);

    if (!cart) {
      return next(new appError("Cart not found", 404));
    }

    const itemIndex = cart.items.findIndex((item: any) => {
      const existingProdId = item.product?._id
        ? item.product._id.toString()
        : item.product?.toString();
      return existingProdId === productId.toString();
    });

    if (itemIndex === -1) {
      return next(new appError("Product not found in cart", 404));
    }

    const item = cart.items[itemIndex];

    if (action === "increase") {
      const productDoc: any = await productModel
        .findById(productId)
        .select("stock");
      if (productDoc && item.quantity + 1 > productDoc.stock) {
        return next(new appError("Insufficient stock", 400));
      }
      item.quantity += 1;
    } else if (action === "decrease") {
      if (item.quantity - 1 <= 0) {
        // Automatically and cleanly remove item when quantity reaches 0
        cart.items.splice(itemIndex, 1);
      } else {
        item.quantity -= 1;
      }
    }

    cart.totalPrice = cart.items.reduce(
      (total: number, it: any) => total + (it.price || 0) * (it.quantity || 1),
      0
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
      message: "Cart item quantity updated successfully",
      data: {
        cart,
      },
    });
  } catch (error) {
    next(error);
  }
};

const clearCart = async (req: any, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.id;
    const sessionId = req.sessionID;
    const query = userId ? { user: userId } : { sessionId: sessionId };

    const cart = await cartModel.findOne(query);
    if (cart) {
      cart.items = [];
      cart.totalPrice = 0;
      await cart.save();
    }

    res.status(200).json({
      status: "success",
      message: "Cart cleared successfully",
      data: {
        cart: cart || { items: [], totalPrice: 0 },
      },
    });
  } catch (error) {
    next(error);
  }
};

export { getCart, removeFromCart, updateCartItemQuantity, clearCart };
