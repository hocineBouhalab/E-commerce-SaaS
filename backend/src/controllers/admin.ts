import shopModel from "../models/shopModel";
import orderModel from "../models/orderModel";
import { Request, Response, NextFunction } from "express";
import appError from "../utils/appError";
import { ShopStatus } from "../interfaces/IShop";
import userModel from "../models/userModel";
import productModel from "../models/productModel";
import { UserRole } from "../interfaces/IUser";
import { recalculateShopRating } from "../utils/shopReviews";

const updateShopsStatus = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { shopId } = req.params;
    const { status } = req.body;

    const isShopExist = await shopModel.findById(shopId);
    if (!isShopExist) {
      return next(new appError("Shop not found", 404));
    }

    if (!Object.values(ShopStatus).includes(status as ShopStatus)) {
      return next(new appError("Invalid shop status", 400));
    }

    const updateShop = await shopModel.findByIdAndUpdate(
      shopId,
      { status },
      { new: true, runValidators: true },
    );

    res.status(200).json({
      status: "success",
      message: `Shop status updated to ${status}`,
      data: { shop: updateShop },
    });
  } catch (error: Error | any) {
    return next(new appError(error.message || "Failed to get shops", 500));
  }
};

const getAllShops = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const skip = (page - 1) * limit;

    const shops = await shopModel
      .find()
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 })
      .populate("owner", "name email phone role shopId");
    shops.forEach(recalculateShopRating);

    const activeShopsCount = await shopModel.countDocuments({
      status: ShopStatus.ACTIVE,
    });

    res.status(200).json({
      status: "success",
      data: {
        shops,
        activeShopsCount,
        pagination: {
          length: shops.length,
          currentPage: page,
        },
      },
    });
  } catch (error: Error | any) {
    return next(error);
  }
};

const totalUsers = async (req: any, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return next(new appError("User not authenticated", 401));
    }

    const totalUsers = await userModel.countDocuments();

    res.status(200).json({
      status: "success",
      data: {
        totalUsers,
      },
    });
  } catch (error: Error | any) {
    return next(
      new appError(error.message || "Failed to get total users report", 500),
    );
  }
};

const totalOrders = async (req: any, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return next(new appError("User not authenticated", 401));
    }

    const totalOrders = await orderModel.countDocuments();

    res.status(200).json({
      status: "success",
      data: {
        totalOrders,
      },
    });
  } catch (error: Error | any) {
    return next(
      new appError(error.message || "Failed to get total orders report", 500),
    );
  }
};

const getShopDetails = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { shopId } = req.params;
    if (!shopId) {
      return next(new appError("Shop ID is required", 400));
    }

    const shop = await shopModel
      .findById(shopId)
      .populate("owner", "name email phone role shopId");
    if (!shop) {
      return next(new appError("Shop not found", 404));
    }
    recalculateShopRating(shop);

    res.status(200).json({
      status: "success",
      data: { shop },
    });
  } catch (error: Error | any) {
    return next(
      new appError(error.message || "Failed to get shop details", 500),
    );
  }
};

const getPlatformStats = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const [
      totalProducts,
      clientsCount,
      vendorsCount,
      managersCount,
      adminsCount,
      totalShops,
      totalOrdersCount,
      shopsForRating,
      revenueResult,
    ] = await Promise.all([
      productModel.countDocuments(),
      userModel.countDocuments({ role: UserRole.CLIENT }),
      userModel.countDocuments({ role: UserRole.VENDOR }),
      userModel.countDocuments({ role: UserRole.MANAGER }),
      userModel.countDocuments({ role: UserRole.ADMIN }),
      shopModel.countDocuments(),
      orderModel.countDocuments(),
      shopModel.find({ isActive: true }).select("reviews"),
      orderModel.aggregate([
        { $group: { _id: null, totalRevenue: { $sum: "$totalAmount" } } },
      ]),
    ]);

    const totalRevenue = revenueResult[0]?.totalRevenue || 0;
    const verifiedRatings = shopsForRating.flatMap((shop) =>
      shop.reviews
        .filter((review) => review.verifiedPurchase)
        .map((review) => review.rating),
    );
    const avgRating = verifiedRatings.length
      ? verifiedRatings.reduce((total, rating) => total + rating, 0) /
        verifiedRatings.length
      : 0;

    const usersDistribution = [
      { name: "العملاء", value: clientsCount, color: "#10b981" },
      { name: "التجار", value: vendorsCount, color: "#14b8a6" },
      { name: "المدراء", value: managersCount, color: "#059669" },
    ];

    res.status(200).json({
      status: "success",
      data: {
        totalProducts,
        totalCustomers: clientsCount,
        totalVendors: vendorsCount,
        totalManagers: managersCount,
        totalAdmins: adminsCount,
        totalShops,
        totalOrders: totalOrdersCount,
        totalRevenue,
        avgRating,
        usersDistribution,
        systemHealth: {
          database: "connected",
          uptimeSeconds: Math.floor(process.uptime()),
          nodeVersion: process.version,
          status: "healthy",
          timestamp: new Date(),
        },
      },
    });
  } catch (error: Error | any) {
    return next(
      new appError(error.message || "Failed to get platform stats", 500),
    );
  }
};

const getBestSellers = async (req: any, res: Response, next: NextFunction) => {
  try {
    const { limit } = req.query;

    const parsedLimit = parseInt(limit as string) || 10;
    const safeLimit = Math.min(Math.max(1, parsedLimit), 50);

    const shops = await shopModel
      .find({ isActive: true })
      .populate("owner", "name email phone");

    const bestSellers = shops
      .map(recalculateShopRating)
      .sort(
        (left, right) =>
          (right.rating || 0) - (left.rating || 0) ||
          (right.ratingCount || 0) - (left.ratingCount || 0),
      )
      .slice(0, safeLimit);

    res.status(200).json({
      status: "success",
      data: {
        bestSellers,
      },
    });
  } catch (error: Error | any) {
    next(error);
  }
};

const getAllUsers = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const skip = (page - 1) * limit;
    const role = req.query.role as string;
    const search = req.query.search as string;

    const filter: any = {};
    if (role) filter.role = role;
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
        { phone: { $regex: search, $options: "i" } },
      ];
    }

    const users = await userModel
      .find(filter)
      .select("-password -refreshToken")
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 });

    const total = await userModel.countDocuments(filter);

    res.status(200).json({
      status: "success",
      results: users.length,
      data: {
        users,
        pagination: {
          total,
          page,
          pages: Math.ceil(total / limit),
        },
      },
    });
  } catch (error: Error | any) {
    next(error);
  }
};

const getAllOrders = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const skip = (page - 1) * limit;
    const status = req.query.status as string;

    const filter: any = {};
    if (status) filter.status = status;

    const orders = await orderModel
      .find(filter)
      .populate("user", "name email phone")
      .populate("shop", "name slug")
      .populate("items.product", "name price images")
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 });

    const total = await orderModel.countDocuments(filter);

    res.status(200).json({
      status: "success",
      results: orders.length,
      data: {
        orders,
        pagination: {
          total,
          page,
          pages: Math.ceil(total / limit),
        },
      },
    });
  } catch (error: Error | any) {
    next(error);
  }
};

export {
  updateShopsStatus,
  getAllShops,
  getShopDetails,
  totalUsers,
  totalOrders,
  getPlatformStats,
  getBestSellers,
  getAllUsers,
  getAllOrders,
};
