const { Op } = require("sequelize");
const { validationResult } = require("express-validator");
const Product = require("../models/Product");

exports.getProducts = async (req, res) => {
  try {
    const page = parseInt(req.query.page || "1", 10);
    const limit = Math.min(parseInt(req.query.limit || "20", 10), 100);
    const offset = (page - 1) * limit;

    const { q, minPrice, maxPrice, sort } = req.query;
    const where = {};
    if (q) where.name = { [Op.iLike]: `%${q}%` };
    if (minPrice || maxPrice) {
      where.price = {};
      if (minPrice) where.price[Op.gte] = parseFloat(minPrice);
      if (maxPrice) where.price[Op.lte] = parseFloat(maxPrice);
    }

    const order = [];
    if (sort === "price_asc") order.push(["price", "ASC"]);
    if (sort === "price_desc") order.push(["price", "DESC"]);
    if (!order.length) order.push(["createdAt", "DESC"]);

    const { rows, count } = await Product.findAndCountAll({
      where,
      limit,
      offset,
      order,
    });
    return res.json({ data: rows, meta: { page, limit, total: count } });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Could not list products" });
  }
};

exports.getProduct = async (req, res) => {
  try {
    const product = await Product.findByPk(req.params.id);
    if (!product) return res.status(404).json({ message: "Product not found" });
    return res.json(product);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Could not fetch product" });
  }
};

exports.createProduct = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty())
    return res.status(422).json({ errors: errors.array() });

  try {
    const { name, description, price, stock } = req.body;
    const product = await Product.create({ name, description, price, stock });
    return res.status(201).json(product);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Could not create product" });
  }
};

exports.updateProduct = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty())
    return res.status(422).json({ errors: errors.array() });

  try {
    const product = await Product.findByPk(req.params.id);
    if (!product) return res.status(404).json({ message: "Product not found" });

    const { name, description, price, stock } = req.body;
    if (name !== undefined) product.name = name;
    if (description !== undefined) product.description = description;
    if (price !== undefined) product.price = price;
    if (stock !== undefined) product.stock = stock;

    await product.save();
    return res.json(product);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Could not update product" });
  }
};

exports.deleteProduct = async (req, res) => {
  try {
    const product = await Product.findByPk(req.params.id);
    if (!product) return res.status(404).json({ message: "Product not found" });
    await product.destroy();
    return res.status(204).send();
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Could not delete product" });
  }
};
