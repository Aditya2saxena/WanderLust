const ExpressError = require("../utils/ExpressError.js");

function validateListing(req, res, next) {
  const { listing } = req.body;

  if (!listing) {
    throw new ExpressError(400, "Send valid data for listing");
  }

  const requiredFields = [
    "title",
    "description",
    "price",
    "country",
    "location",
    "category",
  ];
  for (const field of requiredFields) {
    if (!String(listing[field] ?? "").trim()) {
      throw new ExpressError(400, `${field} is required`);
    }
  }

  if (Number(listing.price) < 0) {
    throw new ExpressError(400, "price must be a positive value");
  }

  next();
}

module.exports = validateListing;
