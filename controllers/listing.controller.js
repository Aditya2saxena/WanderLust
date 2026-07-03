const Listing = require("../models/listing.js");
const ExpressError = require("../utils/ExpressError.js");
const {
  buildImageData,
  deleteStoredImage,
  uploadImage,
} = require("../utils/imageHelper.js");

module.exports.index = async (req, res) => {
  const allListings = await Listing.find({});
  res.render("listings/index.ejs", { allListings });
};

module.exports.renderNewForm = (req, res) => {
  res.render("listings/new.ejs");
};

module.exports.showListing = async (req, res) => {
  const { id } = req.params;
  const listing = await Listing.findById(id)
    .populate("owner")
    .populate({
      path: "reviews",
      populate: {
        path: "author",
      },
    });

  if (!listing) {
    throw new ExpressError(404, "Listing not found");
  }

  res.render("listings/show.ejs", { listing });
};

module.exports.createListing = async (req, res) => {
  const newListing = new Listing(req.body.listing);
  newListing.image = (await uploadImage(req.file)) ||
    buildImageData(req.body.listing.imageUrl);
  newListing.owner = req.user._id;
  await newListing.save();
  req.flash("success", "Listing created successfully");
  res.redirect(`/listings/${newListing._id}`);
};

module.exports.renderEditForm = async (req, res) => {
  const { id } = req.params;
  const listing = await Listing.findById(id);

  if (!listing) {
    throw new ExpressError(404, "Listing not found");
  }

  res.render("listings/edit.ejs", { listing });
};

module.exports.updateListing = async (req, res) => {
  const { id } = req.params;
  const listing = await Listing.findById(id);

  if (!listing) {
    throw new ExpressError(404, "Listing not found");
  }

  listing.set(req.body.listing);

  if (req.file) {
    const uploadedImage = await uploadImage(req.file);
    await deleteStoredImage(listing.image);
    listing.image = uploadedImage;
  } else {
    const nextImageUrl = String(req.body.listing.imageUrl || "").trim();

    if (nextImageUrl) {
      if (nextImageUrl !== listing.image.url) {
        await deleteStoredImage(listing.image);
        listing.image = buildImageData(nextImageUrl);
      }
    } else if (!listing.image || !listing.image.url) {
      listing.image = buildImageData("");
    }
  }

  await listing.save();
  req.flash("success", "Listing updated successfully");
  res.redirect(`/listings/${id}`);
};

module.exports.destroyListing = async (req, res) => {
  const { id } = req.params;
  const listing = await Listing.findById(id);

  if (!listing) {
    throw new ExpressError(404, "Listing not found");
  }

  await deleteStoredImage(listing.image);
  const deletedListing = await Listing.findByIdAndDelete(id);

  if (!deletedListing) {
    throw new ExpressError(404, "Listing not found");
  }

  req.flash("success", "Listing deleted successfully");
  res.redirect("/listings");
};
