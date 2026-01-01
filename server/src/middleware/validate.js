const validate = (schema) => (req, res, next) => {
    try {
        schema.parse({
            body: req.body,
            query: req.query,
            params: req.params,
        });
        next();
    } catch (err) {
        if (err.errors) {
            // Format Zod errors
            const errorMessages = err.errors.map((e) => `${e.path.join('.')}: ${e.message}`).join(', ');
            return res.status(400).json({ success: false, message: errorMessages });
        }
        next(err);
    }
};

module.exports = validate;
