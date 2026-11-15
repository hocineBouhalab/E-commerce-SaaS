import appError from "../utils/appError";
import cartModel from "../models/cartModel";
import { Types } from "mongoose";

const mergeCart = async (sessionId: string, userId: Types.ObjectId) => {
  try {
    if (!sessionId || !userId) return;

    const userCart = await cartModel.findOne({ user: userId });
    const guestCart = await cartModel.findOne({ sessionId });

    if (!guestCart || !guestCart.items || guestCart.items.length === 0) {
      return;
    }

    if (!userCart) {
      await cartModel.updateOne(
        { _id: guestCart._id },
        { $set: { user: userId }, $unset: { sessionId: 1 } },
      );
      return;
    }

    guestCart.items.forEach((item: any) => {
      const guestProdId = item.product?._id
        ? item.product._id.toString()
        : item.product?.toString();

      const existingItem = userCart.items.findIndex((userItem) => {
        const userProdId = userItem.product?._id
          ? userItem.product._id.toString()
          : userItem.product?.toString();
        return userProdId === guestProdId;
      });

      if (existingItem > -1) {
        userCart.items[existingItem].quantity += item.quantity;
      } else {
        userCart.items.push(item);
      }
    });

    await userCart.populate("items.product", "price discountPrice");

    userCart.totalPrice = userCart.items.reduce(
      (total, item: any) =>
        total +
        (item.product?.discountPrice || item.product?.price || item.price || 0) *
          item.quantity,
      0,
    );

    await userCart.save();
    await cartModel.deleteOne({ _id: guestCart._id });
  } catch (error: any) {
    // Log without throwing so login/register flows are never interrupted
    console.error("Cart Merge Warning:", error.message);
  }
};

export default mergeCart;
