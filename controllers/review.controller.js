const Listing = require("../models/listing.js");
const Review = require("../models/review.js");
const ExpressError = require("../utils/ExpressError.js");

module.exports.createReview = async (req, res) => {
  const { id } = req.params;
  const listing = await Listing.findById(id);

  if (!listing) {
    throw new ExpressError(404, "Listing not found");
  }

  const review = new Review(req.body.review);
  review.author = req.user._id;
  review.listing = listing._id;

  await review.save();
  listing.reviews.push(review._id);
  await listing.save();

  req.flash("success", "Review added successfully");
  res.redirect(`/listings/${id}`);
};

module.exports.renderEditForm = async (req, res) => {
  const { id, reviewId } = req.params;
  const listing = await Listing.findById(id);
  const review = await Review.findById(reviewId);

  if (!listing) {
    throw new ExpressError(404, "Listing not found");
  }

  if (!review) {
    throw new ExpressError(404, "Review not found");
  }

  res.render("reviews/edit.ejs", { listing, review });
};

module.exports.updateReview = async (req, res) => {
  const { reviewId } = req.params;
  const review = await Review.findByIdAndUpdate(
    reviewId,
    {
      comment: req.body.review.comment,
      rating: req.body.review.rating,
    },
    {
      runValidators: true,
      returnDocument: "after",
    }
  );

  if (!review) {
    throw new ExpressError(404, "Review not found");
  }

  req.flash("success", "Review updated successfully");
  res.redirect(`/listings/${req.params.id}`);
};

module.exports.deleteReview = async (req, res) => {
  const { id, reviewId } = req.params;

  await Listing.findByIdAndUpdate(id, {
    $pull: { reviews: reviewId },
  });
  await Review.findByIdAndDelete(reviewId);

  req.flash("success", "Review deleted successfully");
  res.redirect(`/listings/${id}`);
};
