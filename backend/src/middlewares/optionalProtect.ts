import jwt from "jsonwebtoken";
import { Response, NextFunction } from "express";
import appError from "../utils/appError";
import userModel from "../models/userModel";

const optionalProtect = async (req: any, res: Response, next: NextFunction) => {
  try {
    let token: string | undefined;
    if (req.cookies && req.cookies.accessToken) {
      token = req.cookies.accessToken;
    }

    if (!token) {
      return next();
    }

    try {
      const decoded: any = jwt.verify(token, process.env.JWT_SECRET as string);
      const currentUser = await userModel.findById(decoded.id);

      if (!currentUser) {
        return next();
      }

      req.user = {
        ...currentUser.toObject(),
        id: currentUser._id.toString(),
        _id: currentUser._id,
        role: currentUser.role,
        email: currentUser.email,
        phone: currentUser.phone,
        shopId: currentUser.shopId,
      };

      next();
    } catch (err) {
      return next();
    }
  } catch (err) {
    next(new appError("Invalid token", 401));
  }
};

export default optionalProtect;
