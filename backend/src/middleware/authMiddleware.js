import jwt from "jsonwebtoken";
import User from "../models/user.js";
import normalizeRole from "../utils/normalizeRole.js";

export const requireAuth = async (req, res, next) => {
  const authorization = req.get("authorization") || "";
  const [scheme, token] = authorization.split(" ");
  const cookieToken = req.cookies?.auth_token;
  const bearerToken = scheme === "Bearer" && token ? token : cookieToken;

  if (!bearerToken) {
    return res.status(401).json({
      success: false,
      message: "Please sign in to continue.",
    });
  }

  try {
    const payload = jwt.verify(bearerToken, process.env.JWT_SECRET);
    if (typeof payload === "string" || !payload.id) {
      return res.status(401).json({
        success: false,
        message: "Your session is invalid. Please sign in again.",
      });
    }

    const user = await User.findById(payload.id);
    if (!user || !user.isActive) {
      return res.status(401).json({
        success: false,
        message: "Your session is no longer active. Please sign in again.",
      });
    }

    const role = normalizeRole(user.role);
    if (!role) {
      return res.status(403).json({
        success: false,
        message: "This account type is not supported.",
      });
    }

    req.user = user;
    req.authRole = role;
    return next();
  } catch (error) {
    if (error.name === "TokenExpiredError" || error.name === "JsonWebTokenError") {
      return res.status(401).json({
        success: false,
        message: "Your session has expired. Please sign in again.",
      });
    }
    return next(error);
  }
};

export const requireRole = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.authRole || normalizeRole(req.user.role))) {
    return res.status(403).json({
      success: false,
      message: "You do not have permission to access this resource.",
    });
  }

  return next();
};
