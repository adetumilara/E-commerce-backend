const { validationResult } = require("express-validator");
const sequelize = require("../config/db");
const OrderItem = require("../models/OrderItem");
const Order = require("../models/Order");
const Product = require("../models/Product");

exports.placeOrder = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty())
    return res.status(422).json({ errors: errors.array() });

  const { items } = req.body; // [{ productId, quantity }]
  if (!items || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ message: "Items are required" });
  }

  const t = await sequelize.transaction();
  try {
    // Lock products and validate stock
    const productIds = items.map((i) => i.productId);
    const products = await Product.findAll({
      where: { id: productIds },
      transaction: t,
      lock: t.LOCK.UPDATE,
    });

    if (products.length !== productIds.length) {
      await t.rollback();
      return res
        .status(400)
        .json({ message: "One or more products not found" });
    }

    // Build order items with snapshot price
    const orderItemsPayload = [];
    let total = 0;
    for (const reqItem of items) {
      const product = products.find((p) => p.id === reqItem.productId);
      const qty = parseInt(reqItem.quantity, 10);
      if (!qty || qty < 1) {
        await t.rollback();
        return res
          .status(400)
          .json({ message: "Invalid quantity for a product" });
      }
      if (product.stock < qty) {
        await t.rollback();
        return res
          .status(400)
          .json({ message: `Insufficient stock for ${product.name}` });
      }
      const price = product.price; // snapshot
      total += price * qty;
      orderItemsPayload.push({ productId: product.id, quantity: qty, price });
    }

    const order = await Order.create(
      { userId: req.user.id, total_amount: total, status: "pending" },
      { transaction: t }
    );

    for (const oi of orderItemsPayload) {
      await OrderItem.create(
        {
          orderId: order.id,
          productId: oi.productId,
          quantity: oi.quantity,
          price: oi.price,
        },
        { transaction: t }
      );
      // decrement stock
      const prod = products.find((p) => p.id === oi.productId);
      prod.stock -= oi.quantity;
      await prod.save({ transaction: t });
    }

    await t.commit();
    return res.status(201).json({
      id: order.id,
      total_amount: order.total_amount,
      status: order.status,
    });
  } catch (err) {
    console.error(err);
    await t.rollback();
    return res.status(500).json({ message: "Could not place order" });
  }
};
exports.getOrders = async (req, res) => {
  try {
    const where =
      req.user.role === "admin" && req.query.all === "true"
        ? {}
        : { userId: req.user.id };
    const orders = await Order.findAll({
      where,
      include: [{ model: OrderItem, include: [Product] }],
      order: [["createdAt", "DESC"]],
    });
    return res.json(orders);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Could not fetch orders" });
  }
};

exports.getOrder = async (req, res) => {
  try {
    const order = await Order.findByPk(req.params.id, {
      include: [{ model: OrderItem, include: [Product] }],
    });
    if (!order) return res.status(404).json({ message: "Order not found" });
    if (order.userId !== req.user.id && req.user.role !== "admin")
      return res.status(403).json({ message: "Forbidden" });
    return res.json(order);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Could not fetch order" });
  }
};
