import { IShop } from "../interfaces/IShop";

type ShopReviewSummary = Pick<IShop, "reviews" | "ratingCount" | "rating">;

export const recalculateShopRating = <T extends ShopReviewSummary>(shop: T): T => {
  const verifiedReviews = (shop.reviews || []).filter(
    (review) => review.verifiedPurchase,
  );

  shop.reviews = verifiedReviews;
  shop.ratingCount = verifiedReviews.length;
  shop.rating = verifiedReviews.length
    ? verifiedReviews.reduce((total, review) => total + review.rating, 0) /
      verifiedReviews.length
    : 0;

  return shop;
};
