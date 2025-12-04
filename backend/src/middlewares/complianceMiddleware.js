module.exports = (models) => {
    return async (req, res, next) => {
        try { next(); } catch (e) { next(e); }
    };
};






















