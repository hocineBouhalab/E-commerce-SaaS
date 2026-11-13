import { Router } from "express";
import addToCart from "../controllers/addCart";
import { getCart, removeFromCart, updateCartItemQuantity } from "../controllers/getCart";
import asyncWrapper from "../utils/asyncWrapper";
import optionalProtect from "../middlewares/optionalProtect";
import authorizedRoles from "../middlewares/authorizedRoles";
import { UserRole } from "../interfaces/IUser";
import { validate } from "../middlewares/validate";
import { addToCartSchema } from "../validations/cartValidation";

const router = Router();

router.post(
  "/add",
  optionalProtect,
  validate({ body: addToCartSchema }),
  asyncWrapper(addToCart),
);

router.get(
  "/",
  optionalProtect,
  asyncWrapper(getCart),
);

router.delete(
  "/delete/:id",
  optionalProtect,
  asyncWrapper(removeFromCart),
);

router.patch(
  "/update",
  optionalProtect,
  asyncWrapper(updateCartItemQuantity),
);

export default router;
