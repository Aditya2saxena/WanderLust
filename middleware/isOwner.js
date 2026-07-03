const Listing = require("../models/listing.js");
const ExpressError = require("../utils/ExpressError.js");

async function isOwner(req, res, next) {
  const { id } = req.params;
  const listing = await Listing.findById(id);

  if (!listing) {
    throw new ExpressError(404, "Listing not found");
  }

  if (!listing.owner || !listing.owner.equals(req.user._id)) {
    req.flash("error", "You do not have permission to do that");
    return res.redirect(`/listings/${id}`);
  }

  next();
}

module.exports = isOwner;
