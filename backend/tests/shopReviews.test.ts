import { recalculateShopRating } from "../src/utils/shopReviews";

describe("recalculateShopRating", () => {
  it("calculates the summary only from verified purchase reviews", () => {
    const shop = {
      reviews: [
        { name: "Verified", comment: "Good", rating: 4, verifiedPurchase: true, createdAt: new Date() },
        { name: "Unverified", comment: "Fake", rating: 5, verifiedPurchase: false, createdAt: new Date() },
      ],
      rating: 5,
      ratingCount: 2,
    };

    recalculateShopRating(shop);

    expect(shop.reviews).toHaveLength(1);
    expect(shop.rating).toBe(4);
    expect(shop.ratingCount).toBe(1);
  });

  it("returns zero when there are no verified reviews", () => {
    const shop = {
      reviews: [{ name: "Unverified", comment: "Review", rating: 5, verifiedPurchase: false, createdAt: new Date() }],
      rating: 5,
      ratingCount: 1,
    };

    recalculateShopRating(shop);

    expect(shop.reviews).toHaveLength(0);
    expect(shop.rating).toBe(0);
    expect(shop.ratingCount).toBe(0);
  });
});
