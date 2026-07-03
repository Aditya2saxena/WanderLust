const express = require("express");
const router = express.Router({ mergeParams: true });

const wrapAsync = require("../utils/wrapAsync.js");
const isLoggedIn = require("../middleware/isLoggedIn.js");
const isReviewAuthor = require("../middleware/isReviewAuthor.js");
const validateReview = require("../middleware/validateReview.js");
const reviewController = require("../controllers/review.controller.js");

router.post(
  "/",
  isLoggedIn,
  validateReview,
  wrapAsync(reviewController.createReview)
);

router.get(
  "/:reviewId/edit",
  isLoggedIn,
  wrapAsync(isReviewAuthor),
  wrapAsync(reviewController.renderEditForm)
);

router.put(
  "/:reviewId",
  isLoggedIn,
  wrapAsync(isReviewAuthor),
  validateReview,
  wrapAsync(reviewController.updateReview)
);

router.post(
  "/:reviewId/edit",
  isLoggedIn,
  wrapAsync(isReviewAuthor),
  validateReview,
  wrapAsync(reviewController.updateReview)
);

router.post(
  "/:reviewId/delete",
  isLoggedIn,
  wrapAsync(isReviewAuthor),
  wrapAsync(reviewController.deleteReview)
);

router.delete(
  "/:reviewId",
  isLoggedIn,
  wrapAsync(isReviewAuthor),
  wrapAsync(reviewController.deleteReview)
);

module.exports = router;
