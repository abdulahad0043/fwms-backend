// Centralized error handler. Any error passed to next(err), or thrown inside
// an expressAsyncHandler-wrapped controller, ends up here.
export const errorMiddleware = (err, req, res, next) => {
    res.status(res.statusCode && res.statusCode !== 200 ? res.statusCode : 500).json({
        success: false,
        message: err.message || "Something went wrong"
    });
};

// Catches requests to routes that don't exist (404).
export const notFound = (req, res, next) => {
    res.status(404).json({
        success: false,
        message: `Route not found - ${req.originalUrl}`
    });
};
