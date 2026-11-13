/// <reference types="jest" />
import mongoose from "mongoose";
import request from "supertest";
import jwt from "jsonwebtoken";
import { app, server } from "../src/app";
import userModel from "../src/models/userModel";
import shopModel from "../src/models/shopModel";
import productModel from "../src/models/productModel";
import cartModel from "../src/models/cartModel";
import { UserRole } from "../src/interfaces/IUser";
import { OrderMethod } from "../src/interfaces/IShop";

describe("🏥 Health & Core API Tests", () => {
  afterAll(async () => {
    await new Promise<void>((resolve, reject) => {
      server.close((err) => {
        if (err) {
          reject(err);
          return;
        }
        resolve();
      });
    });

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

  it("POST /api/v1/cart/add should allow anonymous guest carts before product lookup", async () => {
    const res = await request(app)
      .post("/api/v1/cart/add")
      .send({ productId: "507f1f77bcf86cd799439011", quantity: 1 });

    expect([404, 400, 200]).toContain(res.status);
    expect(res.body).toHaveProperty("status");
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
});
