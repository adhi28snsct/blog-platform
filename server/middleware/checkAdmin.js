export const checkAdmin = (req, res, next) => {
  if (!req.user || req.user.role !== 'admin') {
    console.warn(`Access denied: User ${req.user?.email || 'unknown'} attempted to access admin route ${req.originalUrl}`);
    return res.status(403).json({
      success: false,
      error: 'Access denied. Admins only.'
    });
  }
  next();
};