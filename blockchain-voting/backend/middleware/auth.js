/* eslint-disable no-undef */
import jwt from 'jsonwebtoken'
export default function (req, res, next) {
  const authHeader = req.header("Authorization");
  if (!authHeader) {
    return res.status(401).json({ msg: "No token, authorization denied" });
  }

  // Split header and validate format
  const parts = authHeader.split(' ');
  if (parts.length !== 2 || parts[0] !== 'Bearer') {
    return res.status(401).json({ msg: "Invalid token format" });
  }
  const token = parts[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  // eslint-disable-next-line no-unused-vars
  } catch (err) {
    res.status(401).json({ msg: "Token is not valid" });
  }
};