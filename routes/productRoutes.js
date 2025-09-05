const express = require("express");
const productRoutes = express.Router();
const productController = require("../controllers/productController");
const { auth, admin } = require("../middleware/authMiddleware");

productRoutes.get("/", productController.getProducts);
productRoutes.get("/:id", productController.getProduct);
productRoutes.post("/", auth, admin, productController.createProduct);
productRoutes.put("/:id", auth, admin, productController.updateProduct);
productRoutes.delete("/:id", auth, admin, productController.deleteProduct);

module.exports = productRoutes;
