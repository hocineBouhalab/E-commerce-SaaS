import cartModel from "../models/cartModel";
import { Types } from "mongoose";

const mergeCart = async (sessionId: string, userId: Types.ObjectId) => {
  if (!sessionId || !userId) return;

  const userCart = await cartModel.findOne({ user: userId });
  const guestCart = await cartModel.findOne({ sessionId });

  if (!guestCart || guestCart.items.length === 0) return;

  if (!userCart) {
    guestCart.user = userId;
    guestCart.sessionId = undefined;
    await guestCart.save();
    return;
  }

  for (const guestItem of guestCart.items) {
    const guestProductId = guestItem.product.toString();
    const existingItem = userCart.items.find(
      (item) => item.product.toString() === guestProductId,
    );

    if (existingItem) {
      existingItem.quantity += guestItem.quantity;
    } else {
      userCart.items.push(guestItem);
    }
  }

  userCart.totalPrice = userCart.items.reduce(
    (total, item) => total + item.quantity * item.price,
    0,
  );

  await userCart.save();
  await cartModel.deleteOne({ _id: guestCart._id });
};

export default mergeCart;
