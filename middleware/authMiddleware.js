const jwt = require("jsonwebtoken");
require("dotenv").config();

const auth = (req, res, next) => {
  const token = req.headers["authorization"]?.split(" ")[1];

  if (!token)
    return res.status(401).json({
      message: "Access Denied",
    });

  try {
    const verified = jwt.verify(token, process.env.JWT_SECRET);
    req.user = verified;
    next();
  } catch (err) {
    res.status(400).json({ message: "Invalid Token" });
  }
};

const admin = (req, res, next) => {
  console.log(req.user);
  if (req.user.role !== "admin")
    return res.status(403).json({ message: "Admins only" });
  next();
};

module.exports = { auth, admin };
