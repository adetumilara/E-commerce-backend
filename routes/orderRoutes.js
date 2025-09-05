const express = require("express");

const orderRoutes = express();
const { auth } = require("../middleware/authMiddleware");
const {
  placeOrder,
  getOrders,
  getOrder,
  cancelOrder,
} = require("../controllers/orderController");

orderRoutes.post("/", auth, placeOrder);
orderRoutes.get("/", auth, getOrders);
orderRoutes.get("/:id", auth, getOrder);
// orderRoutes.delete("/:id", auth, cancelOrder);
module.exports = orderRoutes;
