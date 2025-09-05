const { DataTypes } = require("sequelize");

const sequelize = require("./../config/db");

const Product = sequelize.define("product", {
  name: { type: DataTypes.STRING, allowNull: false },
  price: { type: DataTypes.FLOAT, allowNull: false },
  stock: { type: DataTypes.INTEGER, allowNull: false },
  description: { type: DataTypes.STRING, allowNull: false },
});

module.exports = Product;
