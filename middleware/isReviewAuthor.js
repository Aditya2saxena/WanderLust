const Review = require("../models/review.js");
const ExpressError = require("../utils/ExpressError.js");

async function isReviewAuthor(req, res, next) {
  const { reviewId, id } = req.params;
  const review = await Review.findById(reviewId);

  if (!review) {
    throw new ExpressError(404, "Review not found");
  }

  if (!review.author.equals(req.user._id)) {
    req.flash("error", "You do not have permission to do that");
    return res.redirect(`/listings/${id}`);
  }

  req.review = review;
  next();
}

module.exports = isReviewAuthor;
