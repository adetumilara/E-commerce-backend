const express = require("express");
const userRoutes = express();
const { auth } = require("../middleware/authMiddleware");
const {
  register,
  login,
  getProfile,
} = require("../controllers/userController");

userRoutes.post("/register", register);
userRoutes.post("/login", login);
userRoutes.post("/:id", auth, register);

module.exports = userRoutes;
