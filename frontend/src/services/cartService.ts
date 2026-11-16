import api from "@/lib/api";

const normalizeCartResponse = (payload: any) => {
  if (!payload) return { items: [] };

  if (Array.isArray(payload)) {
    return { items: payload };
  }

  const cart = payload.data?.cart ?? payload.cart ?? payload.data ?? payload;

  return {
    ...cart,
    items: Array.isArray(cart?.items) ? cart.items : [],
  };
};

const cartService = {
  addToCart: async (productId: any, quantity: number, options?: any) => {
    try {
      const response = await api.post("/cart/add", { productId, quantity, options });
      return normalizeCartResponse(response.data);
    } catch (error: Error | any) {
      throw new Error(error.response?.data?.message || "failed to add to cart");
    }
  },

  getCart: async () => {
    try {
      const response = await api.get("/cart");
      return normalizeCartResponse(response.data);
    } catch (error: Error | any) {
      throw new Error(error.response?.data?.message || "failed to get cart");
    }
  },

  getCartLength: async () => {
    try {
      const response = await api.get("/cart");
      return response.data.cartLength ?? 0;
    } catch (error: Error | any) {
      throw new Error(error.response?.data?.message || "failed to get cart length");
    }
  },

  updateCartItem: async (action: string, productId: string) => {
    try {
      const response = await api.patch("/cart/update", { action, productId });
      return normalizeCartResponse(response.data);
    } catch (error: Error | any) {
      throw new Error(error.response?.data?.message || "failed to update cart item");
    }
  },

  removeCartItem: async (productId: string) => {
    try {
      const response = await api.delete(`/cart/delete/${productId}`);
      return normalizeCartResponse(response.data);
    } catch (error: Error | any) {
      throw new Error(error.response?.data?.message || "failed to remove cart item");
    }
  },

  clearCart: async () => {
    try {
      const response = await api.delete("/cart/clear");
      return normalizeCartResponse(response.data);
    } catch (error: Error | any) {
      throw new Error(error.response?.data?.message || "failed to clear cart");
    }
  },
};

export default cartService;
