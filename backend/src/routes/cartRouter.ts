import { Router } from "express";
import addToCart from "../controllers/addCart";
import {
  getCart,
  removeFromCart,
  updateCartItemQuantity,
  clearCart,
} from "../controllers/getCart";
import asyncWrapper from "../utils/asyncWrapper";
import optionalProtect from "../middlewares/optionalProtect";
import authorizedRoles from "../middlewares/authorizedRoles";
import { UserRole } from "../interfaces/IUser";
import { validate } from "../middlewares/validate";
import { addToCartSchema } from "../validations/cartValidation";

const router = Router();

const ALL_ROLES = [
  UserRole.CLIENT,
  UserRole.VENDOR,
  UserRole.ADMIN,
  UserRole.MANAGER,
];

router.post(
  "/add",
  optionalProtect,
  authorizedRoles(...ALL_ROLES),
  validate({ body: addToCartSchema }),
  asyncWrapper(addToCart),
);

router.get(
  "/",
  optionalProtect,
  authorizedRoles(...ALL_ROLES),
  asyncWrapper(getCart),
);

router.delete(
  "/clear",
  optionalProtect,
  authorizedRoles(...ALL_ROLES),
  asyncWrapper(clearCart),
);

router.delete(
  "/delete/:id",
  optionalProtect,
  authorizedRoles(...ALL_ROLES),
  asyncWrapper(removeFromCart),
);

router.patch(
  "/update",
  optionalProtect,
  authorizedRoles(...ALL_ROLES),
  asyncWrapper(updateCartItemQuantity),
);

export default router;
