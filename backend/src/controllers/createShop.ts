import { Request, Response, NextFunction } from "express";
import shopModel from "../models/shopModel";
import appError from "../utils/appError";
import mongoose from "mongoose";
import productModel from "../models/productModel";
import orderModel from "../models/orderModel";
import { OrderStatus } from "../interfaces/ICart";
import slugify from "slugify";
import { ShopStatus } from "../interfaces/IShop";
import { UserRole } from "../interfaces/IUser";
import { REMOVED_PRODUCT_SLUGS } from "../constants/catalog";
import { recalculateShopRating } from "../utils/shopReviews";

const createShop = async (req: any, res: Response, next: NextFunction) => {
  try {
    const { name, description } = req.body;
    if (!name || !description) {
      return next(new appError("Missing required fields", 400));
    }
    const ownerId = req.user?._id;

    const existingShop = await shopModel.findOne({ owner: ownerId });
    if (existingShop) {
      return next(
        new appError(
          "You already have a shop. Only one shop per user is allowed.",
          400,
        ),
      );
    }

    const existingShopName = await shopModel.findOne({ name: req.body.name });
    if (existingShopName) {
      return next(
        new appError(
          "A shop with this name already exists. Please choose a different name.",
          400,
        ),
      );
    }

    const newShop = await shopModel.create({
      name,
      description,
      owner: ownerId,
      status: ShopStatus.ACTIVE,
    });

    const shopOwner = mongoose.model("User");
    await shopOwner.findByIdAndUpdate(ownerId, {
      "vendorInfo.storeName": newShop.name,
      shopId: newShop._id,
    });

    res.status(201).json({
      status: "success",
      data: {
        shop: newShop,
      },
    });
  } catch (error: any) {
    if (error.code === 11000) {
      return next(
        new appError(
          "Shop name already exists. Please choose a different name.",
          400,
        ),
      );
    }
    return next(error);
  }
};

const getShopBySlug = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { slug } = req.params;
    const shop = await shopModel
      .findOne({ slug, isActive: true })
      .populate("owner", "name email phone");

    if (!shop) {
      return next(new appError("Shop not found", 404));
    }
    recalculateShopRating(shop);

    const products = await productModel
      .find({
        shop: shop._id,
        isActive: true,
        slug: { $nin: REMOVED_PRODUCT_SLUGS },
      })
      .select(
        "name description stock slug price discountPrice category images options",
      );

    res.status(200).json({
      status: "success",
      data: {
        shop,
        products,
      },
    });
  } catch (error) {
    return next(error);
  }
};

const getMyShop = async (req: any, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?._id;
    if (!userId) {
      return res.status(401).json({
        status: "error",
        message: "Unauthorized - User not authenticated",
      });
    }

    const shop = await shopModel.findOne({ owner: userId });
    if (!shop) {
      return res.status(200).json({
        status: "success",
        data: {
          shop: null,
        },
      });
    }
    recalculateShopRating(shop);
    res.status(200).json({
      status: "success",
      data: {
        shop,
      },
    });
  } catch (error) {
    return next(error);
  }
};

const getAllShops = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const shops = await shopModel
      .find({ isActive: true })
      .populate("owner", "name email phone");
    shops.forEach(recalculateShopRating);
    res.status(200).json({
      status: "success",
      results: shops.length,
      data: {
        shops,
      },
    });
  } catch (error: Error | any) {
    return next(error);
  }
};

const getShopById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    if (!id) {
      return next(new appError("Shop ID is required", 400));
    }

    const shop = await shopModel
      .findById(id)
      .populate("owner", "name email phone");

    if (!shop) {
      return next(new appError("Shop not found", 404));
    }
    recalculateShopRating(shop);

    res.status(200).json({
      status: "success",
      data: {
        shop,
      },
    });
  } catch (error: Error | any) {
    next(error);
  }
};

const totalSalesReport = async (
  req: any,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { shopId } = req.body;
    if (!shopId) {
      return next(new appError("Shop ID is required", 400));
    }

    const existingShop = await shopModel.findById(shopId);
    if (!existingShop) {
      return next(new appError("Shop not found", 404));
    }

    const userOrders = await orderModel.find({
      "items.shop": shopId,
      status: { $in: [OrderStatus.DELIVERED] },
    });

    const totalSales = userOrders.reduce((acc: any, order: any) => {
      return acc + order.totalAmount;
    }, 0);

    const newOrders = await orderModel.find({
      "items.shop": shopId,
      status: { $in: [OrderStatus.PENDING] },
    });

    res.status(200).json({
      status: "success",
      data: {
        totalSales,
        newOrders: newOrders.length,
      },
    });
  } catch (error: Error | any) {
    next(error);
  }
};

const getMonthlySalesReport = async (
  req: any,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { shopId } = req.body;
    const currentYear = new Date().getFullYear();

    const startOfYear = new Date(currentYear, 0, 1);
    const endOfYear = new Date(currentYear, 11, 31, 23, 59, 59);

    const existingShop = await shopModel.findById(shopId);
    if (!existingShop) {
      return next(new appError("Shop not found", 404));
    }

    const yearlyOrders = await orderModel.find({
      "items.shop": shopId,
      status: { $in: [OrderStatus.DELIVERED] },
      createdAt: { $gte: startOfYear, $lte: endOfYear },
    });

    const monthNames = [
      "يناير",
      "فبراير",
      "مارس",
      "أبريل",
      "مايو",
      "يونيو",
      "جويلية",
      "أغسطس",
      "سبتمبر",
      "أكتوبر",
      "نوفمبر",
      "ديسمبر",
    ];

    const chartData = monthNames.map((name, index) => {
      const monthlyOrder = yearlyOrders.filter((order) => {
        const orderMonth = new Date(order.createdAt).getMonth();
        return orderMonth === index;
      });

      const sales = monthlyOrder.reduce((sum, item) => {
        return sum + item.totalAmount;
      }, 0);

      const ordersCount = monthlyOrder.length || 0;

      return {
        name,
        sales,
        orders: ordersCount,
      };
    });
    res.status(200).json({
      status: "success",
      data: chartData,
    });
  } catch (error: Error | any) {
    next(error);
  }
};

const viewCount = async (req: any, res: Response, next: NextFunction) => {
  try {
    const { shopSlug } = req.params;

    if (!shopSlug) {
      return next(new appError("Shop Slug is required", 400));
    }

    const shop = await shopModel.findOne({ slug: shopSlug, isActive: true });
    if (!shop) {
      return next(new appError("Shop not found", 404));
    }

    shop.viewCount += 1;
    await shop.save();

    res.status(200).json({
      status: "success",
      data: {
        viewCount: shop.viewCount,
      },
    });
  } catch (error: Error | any) {
    next(error);
  }
};

const updateShopSettings = async (
  req: any,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { shopId } = req.params;
    const body = req.body;
    if (!shopId) {
      return next(new appError("Shop ID is required", 400));
    }

    const user = req.user;
    const isOwner = user?.shopId?.toString() === shopId.toString();
    const isAdmin = user?.role === UserRole.ADMIN;
    if (!isOwner && !isAdmin) {
      return next(
        new appError("You are not authorized to update this shop", 403),
      );
    }

    if (body.slug) {
      body.slug = slugify(body.slug, { lower: true, strict: true });
    }
    const updatedShop = await shopModel.findByIdAndUpdate(shopId, body, {
      new: true,
      runValidators: true,
    });

    if (!updatedShop) {
      return next(new appError("Shop not updated", 404));
    }
    recalculateShopRating(updatedShop);

    res.status(200).json({
      status: "success",
      data: {
        shop: updatedShop,
      },
    });
  } catch (error: Error | any) {
    next(error);
  }
};

const createReview = async (req: any, res: Response, next: NextFunction) => {
  try {
    const { shopId } = req.params;
    const { rating, comment } = req.body;
    const userId = req.user?._id;
    const numericRating = Number(rating);
    const trimmedComment = typeof comment === "string" ? comment.trim() : "";

    if (!shopId || !userId || !Number.isInteger(numericRating) ||
      numericRating < 1 || numericRating > 5 || !trimmedComment) {
      return next(new appError("A valid rating and comment are required", 400));
    }

    const shop = await shopModel.findById(shopId);
    if (!shop) {
      return next(new appError("Shop not found", 404));
    }

    const completedOrder = await orderModel.exists({
      user: userId,
      shop: shopId,
      status: OrderStatus.DELIVERED,
    });
    if (!completedOrder) {
      return next(
        new appError("You can review a shop after a delivered order.", 403),
      );
    }

    const alreadyReviewed = shop.reviews.some(
      (review) => review.user?.toString() === userId.toString(),
    );
    if (alreadyReviewed) {
      return next(
        new appError("You have already reviewed this shop.", 409),
      );
    }

    const newReview = {
      user: userId,
      name: req.user.name,
      rating: numericRating,
      comment: trimmedComment,
      verifiedPurchase: true,
      createdAt: new Date(),
    };
    shop.reviews.push(newReview);
    recalculateShopRating(shop);

    await shop.save();

    res.status(201).json({
      status: "success",
      message: "Review added successfully",
      data: {
        review: newReview,
      },
    });
  } catch (error: Error | any) {
    next(error);
  }
};

const getProductReviews = async (
  req: any,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { shopId } = req.params;

    const shop = await shopModel.findById(shopId);
    if (!shop) {
      return next(new appError("Shop not found", 404));
    }
    recalculateShopRating(shop);

    res.status(200).json({
      status: "success",
      data: {
        reviews: shop.reviews || [],
      },
    });
  } catch (error: Error | any) {
    next(error);
  }
};

export {
  createShop,
  getShopBySlug,
  getMyShop,
  getAllShops,
  getShopById,
  totalSalesReport,
  viewCount,
  getMonthlySalesReport,
  updateShopSettings,
  createReview,
  getProductReviews,
};
