const Favorite = require("../models/favorite.js");
const Listing = require("../models/listing.js");
const ExpressError = require("../utils/ExpressError.js");

module.exports.index = async (req, res) => {
  const favorites = await Favorite.find({ user: req.user._id })
    .sort({ createdAt: -1 })
    .populate({
      path: "listing",
      select: "title image price location country category createdAt",
      options: { lean: true },
    })
    .lean();

  const visibleFavorites = favorites.filter((favorite) => favorite.listing);

  res.render("favorites/index.ejs", {
    favorites: visibleFavorites,
  });
};

module.exports.createFavorite = async (req, res) => {
  const { id } = req.params;
  const listing = await Listing.findById(id).select("_id title").lean();

  if (!listing) {
    throw new ExpressError(404, "Listing not found");
  }

  await Favorite.findOneAndUpdate(
    { user: req.user._id, listing: id },
    { user: req.user._id, listing: id },
    { upsert: true, setDefaultsOnInsert: true }
  );

  req.flash("success", "Favorite added successfully");
  res.redirect(req.get("referer") || `/listings/${id}`);
};

module.exports.deleteFavorite = async (req, res) => {
  const { id } = req.params;

  await Favorite.findOneAndDelete({
    user: req.user._id,
    listing: id,
  });

  req.flash("success", "Favorite removed successfully");
  res.redirect(req.get("referer") || "/favorites");
};
