const express = require("express");
const dotenv = require("dotenv");
const sequelize = require("./config/db.js");
const User = require("./models/User.js");
const Order = require("./models/Order.js");
const Product = require("./models/Product.js");
const OrderItem = require("./models/OrderItem.js");
const app = require("./app.js");

dotenv.config();

// const app = express();

const userRoutes = require("./routes/userRoutes.js");
const authRoutes = require("./routes/authRoutes.js");
const productRoutes = require("./routes/productRoutes.js");
const orderRoutes = require("./routes/orderRoutes.js");

// app.use(express.json());

app.get("/", (req, res) => {
  res.send("E-commerce Backend API is running");
});

const PORT = process.env.PORT || 4040;
const db = async function () {
  try {
    await sequelize.authenticate();
    console.log("Connection to database has been established");
  } catch (err) {
    console.log(err);
  }
};

sequelize.sync({ force: false }).then(() => {
  console.log("✅ Database & tables synced");
});

db();

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
