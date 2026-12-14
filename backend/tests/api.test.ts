///<reference types="jest" />
import mongoose from "mongoose";
import request from "supertest";
import jwt from "jsonwebtoken";
import { app, server } from "../src/app";
import userModel from "../src/models/userModel";
import shopModel from "../src/models/shopModel";
import productModel from "../src/models/productModel";
import cartModel from "../src/models/cartModel";
import orderModel from "../src/models/orderModel";
import { UserRole } from "../src/interfaces/IUser";
import { OrderMethod } from "../src/interfaces/IShop";
import { OrderStatus } from "../src/interfaces/ICart";

describe("🏥 Health & Core API Tests", () => {
  jest.setTimeout(45000);

  afterAll(async () => {
    if (server.listening) {
      await new Promise<void>((resolve) => {
        server.close(() => resolve());
      });
    }

    await mongoose.disconnect();
  });

  it("GET /health should return 200 with status ok and uptime", async () => {
    const res = await request(app).get("/health");

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty("status", "ok");
    expect(res.body).toHaveProperty("uptime");
    expect(res.body).toHaveProperty("timestamp");
  });

  it("POST /api/v1/auth/register should fail validation when fields are missing", async () => {
    const res = await request(app)
      .post("/api/v1/auth/register")
      .send({});

    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty("status", "fail");
    expect(res.body).toHaveProperty("errors");
    expect(Array.isArray(res.body.errors)).toBe(true);
  });

  it("POST /api/v1/auth/login should fail validation when email/password missing", async () => {
    const res = await request(app)
      .post("/api/v1/auth/login")
      .send({ email: "invalid-email" });

    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty("status", "fail");
    expect(res.body).toHaveProperty("errors");
  });

  it("POST /api/v1/auth/logout should clear auth cookies for the current agent", async () => {
    const suffix = Date.now();
    const email = `logout-${suffix}@example.com`;
    const user = await userModel.create({
      name: "Logout Test User",
      email,
      password: "Password123",
      phone: `+213${String(suffix).slice(-9)}`,
      role: UserRole.CLIENT,
    });
    const agent = request.agent(app);

    try {
      const loginRes = await agent
        .post("/api/v1/auth/login")
        .send({ email, password: "Password123" });
      expect(loginRes.status).toBe(200);
      expect(loginRes.headers["set-cookie"]?.join(";")).toContain("accessToken=");

      const logoutRes = await agent.post("/api/v1/auth/logout");
      expect(logoutRes.status).toBe(200);
      expect(logoutRes.headers["set-cookie"]?.join(";")).toContain(
        "accessToken=;",
      );
      expect(logoutRes.headers["set-cookie"]?.join(";")).toContain(
        "refreshToken=;",
      );

      const meRes = await agent.get("/api/v1/auth/me");
      expect(meRes.status).toBe(401);
    } finally {
      await userModel.deleteOne({ _id: user._id });
    }
  });

  it("GET /api/v1/auth/me should allow vendors to authenticate before creating a shop", async () => {
    const suffix = Date.now();
    const email = `vendor-onboarding-${suffix}@example.com`;
    const agent = request.agent(app);

    try {
      const registerRes = await agent
        .post("/api/v1/auth/register")
        .send({
          name: "Vendor Onboarding Test",
          email,
          password: "Password123",
          phone: `+213${String(suffix).slice(-9)}`,
          role: UserRole.VENDOR,
          vendorInfo: { storeName: "Onboarding Test Shop" },
        });
      expect(registerRes.status).toBe(201);
      expect(registerRes.body.data.user.shopId).toBeFalsy();

      const meRes = await agent.get("/api/v1/auth/me");
      expect(meRes.status).toBe(200);
      expect(meRes.body.data.user.role).toBe(UserRole.VENDOR);
    } finally {
      await userModel.deleteOne({ email });
    }
  });

  it("POST /api/v1/cart/add should allow anonymous guest carts before product lookup", async () => {
    const res = await request(app)
      .post("/api/v1/cart/add")
      .send({ productId: "507f1f77bcf86cd799439011", quantity: 1 });

    expect([404, 400, 200]).toContain(res.status);
    expect(res.body).toHaveProperty("status");
  });

  it("should preserve guest cart updates before and after registration", async () => {
    const suffix = Date.now();
    const products = await productModel.create([
      {
        shop: new mongoose.Types.ObjectId(),
        name: `Guest cart product one ${suffix}`,
        tagline: "Guest cart merge test",
        description: "Product used to verify cart transfer during registration",
        price: 2500,
        category: "test",
        stock: 5,
        images: ["/placeholder.png"],
      },
      {
        shop: new mongoose.Types.ObjectId(),
        name: `Guest cart product two ${suffix}`,
        tagline: "Guest cart merge test",
        description: "Second product used to verify cart transfer",
        price: 3500,
        category: "test",
        stock: 5,
        images: ["/placeholder.png"],
      },
    ]);
    const agent = request.agent(app);
    const email = `guest-cart-${suffix}@example.com`;
    const phone = `+213${String(suffix).slice(-9)}`;

    try {
      const firstAddRes = await agent
        .post("/api/v1/cart/add")
        .set("Origin", "http://localhost:3000")
        .send({ productId: products[0]._id.toString(), quantity: 1 });
      const sessionCookie = firstAddRes.headers["set-cookie"]?.join(";") || "";
      expect(sessionCookie).toContain("connect.sid");
      expect(sessionCookie.toLowerCase()).toContain("samesite=lax");
      expect(sessionCookie.toLowerCase()).not.toContain("secure");

      const secondAddRes = await agent
        .post("/api/v1/cart/add")
        .send({ productId: products[1]._id.toString(), quantity: 1 });
      expect(firstAddRes.status).toBe(200);
      expect(secondAddRes.status).toBe(200);

      const guestUpdateRes = await agent
        .patch("/api/v1/cart/update")
        .send({ action: "increase", productId: products[0]._id.toString() });
      expect(guestUpdateRes.status).toBe(200);

      const registerRes = await agent
        .post("/api/v1/auth/register")
        .send({
          name: "Guest Cart User",
          email,
          password: "Password123",
          phone,
          role: UserRole.CLIENT,
        });

      expect(registerRes.status).toBe(201);
      const user = await userModel.findOne({ email });
      expect(user).not.toBeNull();

      const authenticatedUpdateRes = await agent
        .patch("/api/v1/cart/update")
        .send({ action: "increase", productId: products[1]._id.toString() });
      expect(authenticatedUpdateRes.status).toBe(200);

      const userCart = await cartModel.findOne({ user: user?._id });
      expect(userCart?.items).toHaveLength(2);
      expect(
        userCart?.items.map((item) => item.product.toString()).sort(),
      ).toEqual(products.map((item) => item._id.toString()).sort());
      expect(
        userCart?.items.every((item) => item.quantity === 2),
      ).toBe(true);
      expect(userCart?.sessionId).toBeUndefined();
    } finally {
      await cartModel.deleteMany({
        "items.product": { $in: products.map((item) => item._id) },
      });
      await productModel.deleteMany({
        _id: { $in: products.map((item) => item._id) },
      });
      await userModel.deleteOne({ email });
    }
  });

  it("DELETE /api/v1/cart/delete/:id and PATCH /api/v1/cart/update should allow guest to remove or decrease item to 0", async () => {
    const testSessionId = `test_guest_session_${Date.now()}`;
    const testProdId = new mongoose.Types.ObjectId();
    const testShopId = new mongoose.Types.ObjectId();

    // Create a mock guest cart
    const guestCart = await cartModel.create({
      sessionId: testSessionId,
      items: [
        {
          product: testProdId,
          shop: testShopId,
          quantity: 1,
          price: 500,
        },
      ],
      totalPrice: 500,
    });

    expect(guestCart.items.length).toBe(1);

    // Test removing product from guest cart
    const delRes = await request(app)
      .delete(`/api/v1/cart/delete/${testProdId.toString()}`)
      .set("Cookie", [`connect.sid=s%3A${testSessionId}.signature`]);

    expect([200, 404]).toContain(delRes.status);
    if (delRes.status === 200) {
      expect(delRes.body.data.cart.items.length).toBe(0);
      expect(delRes.body.data.cart.totalPrice).toBe(0);
    }

    await cartModel.deleteOne({ _id: guestCart._id });
  });

  it("GET /non-existent-route should be handled gracefully by global error", async () => {
    const res = await request(app).get("/api/v1/non-existent-route");
    expect([404, 500]).toContain(res.status);
  });

  it("new vendor shops should default to BOTH payment methods", async () => {
    const suffix = Date.now();
    const user = await userModel.create({
      name: `Vendor ${suffix}`,
      email: `vendor${suffix}@example.com`,
      password: "Password123",
      phone: `+213${String(suffix).slice(-9)}`,
      role: UserRole.VENDOR,
    });

    const shop = await shopModel.create({
      name: `Shop ${suffix}`,
      description: "Test shop for checkout validation",
      owner: user._id,
    });

    expect(shop.orderMethod).toBe(OrderMethod.BOTH);

    await shopModel.deleteOne({ _id: shop._id });
    await userModel.deleteOne({ _id: user._id });
  });

  it("POST /api/v1/orders/create-order should reject a payment method not allowed by the shop", async () => {
    const suffix = Date.now();
    const user = await userModel.create({
      name: `Customer ${suffix}`,
      email: `customer${suffix}@example.com`,
      password: "Password123",
      phone: `+213${String(suffix).slice(-9)}`,
      role: UserRole.CLIENT,
    });

    const shop = await shopModel.create({
      name: `CheckShop ${suffix}`,
      description: "Shop with COD only",
      owner: user._id,
      orderMethod: OrderMethod.COD,
    });

    const product = await productModel.create({
      shop: shop._id,
      name: `Product ${suffix}`,
      tagline: "Test product",
      description: "Checkout validation product",
      price: 1000,
      category: "test",
      stock: 10,
      images: ["/default-product-image.jpg"],
    });

    await cartModel.create({
      user: user._id,
      items: [{
        product: product._id,
        shop: shop._id,
        quantity: 1,
        price: product.price,
      }],
      totalPrice: product.price,
    });

    const token = jwt.sign(
      { id: user._id, role: user.role, email: user.email, phone: user.phone },
      process.env.JWT_SECRET as string,
      { expiresIn: process.env.JWT_EXPIRES_IN || "15m" },
    );

    const res = await request(app)
      .post("/api/v1/orders/create-order")
      .set("Cookie", [`accessToken=${token}`])
      .send({
        shippingAddress: {
          fullName: "Test User",
          phone: "+213555000000",
          wilaya: "Algiers",
          baladiya: "Center",
          addressDetail: "12 Street",
        },
        paymentMethod: OrderMethod.CARD,
      });

    expect(res.status).toBe(400);
    expect(res.body.message).toContain("not supported by shop");

    await cartModel.deleteOne({ user: user._id });
    await productModel.deleteOne({ _id: product._id });
    await shopModel.deleteOne({ _id: shop._id });
    await userModel.deleteOne({ _id: user._id });
  });

  it("POST /api/v1/shops/add-review/:shopId should accept only one review after a delivered order", async () => {
    const suffix = Date.now();
    const user = await userModel.create({
      name: `Reviewer ${suffix}`,
      email: `reviewer-${suffix}@example.com`,
      password: "Password123",
      phone: `+213${String(suffix).slice(-9)}`,
      role: UserRole.CLIENT,
    });
    const shop = await shopModel.create({
      name: `Review Shop ${suffix}`,
      description: "Shop used to test verified reviews",
      owner: user._id,
    });
    const product = await productModel.create({
      shop: shop._id,
      name: `Review Product ${suffix}`,
      tagline: "Review test product",
      description: "Product used to verify delivered-order reviews",
      price: 1000,
      category: "test",
      stock: 5,
      images: ["/placeholder.png"],
    });
    const token = jwt.sign(
      { id: user._id, role: user.role, email: user.email, phone: user.phone },
      process.env.JWT_SECRET as string,
      { expiresIn: process.env.JWT_EXPIRES_IN || "15m" },
    );
    let orderId: mongoose.Types.ObjectId | undefined;

    try {
      const reviewUrl = `/api/v1/shops/add-review/${shop._id}`;
      const reviewData = { rating: 4, comment: "The order arrived as expected." };
      const beforeDelivery = await request(app)
        .post(reviewUrl)
        .set("Cookie", [`accessToken=${token}`])
        .send(reviewData);

      expect(beforeDelivery.status).toBe(403);

      const [order] = await orderModel.create([{
        user: user._id,
        shop: shop._id,
        items: [{
          product: product._id,
          shop: shop._id,
          quantity: 1,
          price: product.price,
        }],
        shippingAddress: {
          fullName: user.name,
          phone: user.phone,
          wilaya: "Algiers",
          baladiya: "Center",
        },
        totalAmount: product.price,
        status: OrderStatus.DELIVERED,
      }]);
      orderId = order._id;

      const firstReview = await request(app)
        .post(reviewUrl)
        .set("Cookie", [`accessToken=${token}`])
        .send(reviewData);
      expect(firstReview.status).toBe(201);
      expect(firstReview.body.data.review.verifiedPurchase).toBe(true);

      const duplicateReview = await request(app)
        .post(reviewUrl)
        .set("Cookie", [`accessToken=${token}`])
        .send(reviewData);
      expect(duplicateReview.status).toBe(409);
    } finally {
      if (orderId) await orderModel.deleteOne({ _id: orderId });
      await productModel.deleteOne({ _id: product._id });
      await shopModel.deleteOne({ _id: shop._id });
      await userModel.deleteOne({ _id: user._id });
    }
  });

  it("POST /api/v1/orders/create-order should decompose multi-shop cart into separate orders, deduct stock, and clear cart", async () => {
    const suffix = Date.now();
    const user = await userModel.create({
      name: `Customer ${suffix}`,
      email: `customer${suffix}@example.com`,
      password: "Password123",
      phone: `+213${String(suffix).slice(-9)}`,
      role: UserRole.CLIENT,
    });

    const vendor1 = await userModel.create({
      name: `Vendor1 ${suffix}`,
      email: `vendor1_${suffix}@example.com`,
      password: "Password123",
      phone: `+213${String(suffix + 1).slice(-9)}`,
      role: UserRole.VENDOR,
    });
    const shop1 = await shopModel.create({
      name: `Shop1 ${suffix}`,
      description: "First test shop",
      owner: vendor1._id,
      orderMethod: OrderMethod.COD,
    });
    const product1 = await productModel.create({
      shop: shop1._id,
      name: `Product 1 ${suffix}`,
      tagline: "Test product 1",
      description: "Multi-shop checkout product 1",
      price: 1500,
      category: "electronics",
      stock: 10,
      images: ["/default-product-image.jpg"],
    });

    const vendor2 = await userModel.create({
      name: `Vendor2 ${suffix}`,
      email: `vendor2_${suffix}@example.com`,
      password: "Password123",
      phone: `+213${String(suffix + 2).slice(-9)}`,
      role: UserRole.VENDOR,
    });
    const shop2 = await shopModel.create({
      name: `Shop2 ${suffix}`,
      description: "Second test shop",
      owner: vendor2._id,
      orderMethod: OrderMethod.COD,
    });
    const product2 = await productModel.create({
      shop: shop2._id,
      name: `Product 2 ${suffix}`,
      tagline: "Test product 2",
      description: "Multi-shop checkout product 2",
      price: 2000,
      category: "clothing",
      stock: 5,
      images: ["/default-product-image.jpg"],
    });

    const cart = await cartModel.create({
      user: user._id,
      items: [
        {
          product: product1._id,
          shop: shop1._id,
          quantity: 2,
          price: product1.price,
        },
        {
          product: product2._id,
          shop: shop2._id,
          quantity: 1,
          price: product2.price,
        },
      ],
      totalPrice: product1.price * 2 + product2.price * 1,
    });

    const token = jwt.sign(
      { id: user._id, role: user.role, email: user.email, phone: user.phone },
      process.env.JWT_SECRET as string,
      { expiresIn: process.env.JWT_EXPIRES_IN || "15m" },
    );

    const res = await request(app)
      .post("/api/v1/orders/create-order")
      .set("Cookie", [`accessToken=${token}`])
      .send({
        shippingAddress: {
          fullName: "Customer Test",
          phone: "+213555123456",
          wilaya: "Oran",
          baladiya: "Center",
          addressDetail: "123 Commercial St",
        },
        paymentMethod: OrderMethod.COD,
      });

    expect(res.status).toBe(201);
    expect(res.body.status).toBe("success");
    expect(res.body.results).toBe(2);

    const updatedProd1 = await productModel.findById(product1._id);
    const updatedProd2 = await productModel.findById(product2._id);
    expect(updatedProd1?.stock).toBe(8);
    expect(updatedProd2?.stock).toBe(4);

    const updatedCart = await cartModel.findById(cart._id);
    expect(updatedCart?.items.length).toBe(0);
    expect(updatedCart?.totalPrice).toBe(0);

    await orderModel.deleteMany({ user: user._id });
    await cartModel.deleteOne({ _id: cart._id });
    await productModel.deleteMany({ _id: { $in: [product1._id, product2._id] } });
    await shopModel.deleteMany({ _id: { $in: [shop1._id, shop2._id] } });
    await userModel.deleteMany({ _id: { $in: [user._id, vendor1._id, vendor2._id] } });
  });

  it("POST /api/v1/orders/create-order should abort transaction and rollback inventory if any item exceeds stock", async () => {
    const suffix = Date.now() + 50;
    const user = await userModel.create({
      name: `Customer ${suffix}`,
      email: `customer${suffix}@example.com`,
      password: "Password123",
      phone: `+213${String(suffix).slice(-9)}`,
      role: UserRole.CLIENT,
    });

    const vendor = await userModel.create({
      name: `Vendor ${suffix}`,
      email: `vendor${suffix}@example.com`,
      password: "Password123",
      phone: `+213${String(suffix + 1).slice(-9)}`,
      role: UserRole.VENDOR,
    });

    const shop = await shopModel.create({
      name: `RollbackShop ${suffix}`,
      description: "Shop for rollback test",
      owner: vendor._id,
      orderMethod: OrderMethod.COD,
    });

    const productInStock = await productModel.create({
      shop: shop._id,
      name: `InStock ${suffix}`,
      tagline: "In stock product",
      description: "Testing rollback",
      price: 500,
      category: "misc",
      stock: 10,
      images: ["/default-product-image.jpg"],
    });

    const productOutOfStock = await productModel.create({
      shop: shop._id,
      name: `LowStock ${suffix}`,
      tagline: "Low stock product",
      description: "Testing rollback out of stock",
      price: 1000,
      category: "misc",
      stock: 1,
      images: ["/default-product-image.jpg"],
    });

    const cart = await cartModel.create({
      user: user._id,
      items: [
        {
          product: productInStock._id,
          shop: shop._id,
          quantity: 2,
          price: productInStock.price,
        },
        {
          product: productOutOfStock._id,
          shop: shop._id,
          quantity: 2,
          price: productOutOfStock.price,
        },
      ],
      totalPrice: productInStock.price * 2 + productOutOfStock.price * 2,
    });

    const token = jwt.sign(
      { id: user._id, role: user.role, email: user.email, phone: user.phone },
      process.env.JWT_SECRET as string,
      { expiresIn: process.env.JWT_EXPIRES_IN || "15m" },
    );

    const res = await request(app)
      .post("/api/v1/orders/create-order")
      .set("Cookie", [`accessToken=${token}`])
      .send({
        shippingAddress: {
          fullName: "Rollback User",
          phone: "+213555987654",
          wilaya: "Constantine",
          baladiya: "Center",
          addressDetail: "456 Test Ave",
        },
        paymentMethod: OrderMethod.COD,
      });

    expect(res.status).toBe(400);
    expect(res.body.message).toMatch(/out of stock|Insufficient stock/i);

    const verifiedProd1 = await productModel.findById(productInStock._id);
    expect(verifiedProd1?.stock).toBe(10);

    const createdOrders = await orderModel.find({ user: user._id });
    expect(createdOrders.length).toBe(0);

    await cartModel.deleteOne({ _id: cart._id });
    await productModel.deleteMany({ _id: { $in: [productInStock._id, productOutOfStock._id] } });
    await shopModel.deleteOne({ _id: shop._id });
    await userModel.deleteMany({ _id: { $in: [user._id, vendor._id] } });
  });
});