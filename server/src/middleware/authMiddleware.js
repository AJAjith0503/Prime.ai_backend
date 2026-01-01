const jwt = require('jsonwebtoken');
const User = require('../models/User');
const AppError = require('../utils/AppError');

const protect = async (req, res, next) => {
    let token;

    if (
        req.headers.authorization &&
        req.headers.authorization.startsWith('Bearer')
    ) {
        try {
            // Get token from header
            token = req.headers.authorization.split(' ')[1];

            // Verify token
            const decoded = jwt.verify(token, process.env.JWT_SECRET);

            // Get user from the token
            req.user = await User.findById(decoded.id);

            if (!req.user) {
                return next(new AppError('The user belonging to this token no longer exists.', 401));
            }

            next();
        } catch (error) {
            if (error.name === 'TokenExpiredError') {
                return next(new AppError('Your token has expired! Please refresh.', 401));
            }
            return next(new AppError('Not authorized to access this route', 401));
        }
    }

    if (!token) {
        return next(new AppError('Not authorized, no token provided', 401));
    }
};

const authorize = (...roles) => {
    return (req, res, next) => {
        if (!roles.includes(req.user.role)) {
            return next(new AppError(`User role ${req.user.role} is not authorized to access this route`, 403));
        }
        next();
    };
};

module.exports = { protect, authorize };
