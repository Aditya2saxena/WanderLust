const ExpressError = require("../utils/ExpressError.js");

function validateReview(req, res, next) {
  const { review } = req.body;

  if (!review) {
    throw new ExpressError(400, "Send valid data for review");
  }

  const comment = String(review.comment || "").trim();
  const rating = Number(review.rating);

  if (!comment) {
    throw new ExpressError(400, "Review comment is required");
  }

  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    throw new ExpressError(400, "Rating must be between 1 and 5");
  }

  next();
}

module.exports = validateReview;
