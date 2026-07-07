const Listing = require("../models/listing.js");
const Favorite = require("../models/favorite.js");
const ExpressError = require("../utils/ExpressError.js");
const {
  buildImageData,
  deleteStoredImage,
  uploadImage,
} = require("../utils/imageHelper.js");
const {
  categories,
  defaultPageSize,
  pageSizeOptions,
} = require("../utils/listingOptions.js");

function escapeRegex(value = "") {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function buildListingMatch(query) {
  const match = {};
  const search = String(query.q || "").trim();
  const country = String(query.country || "").trim();
  const location = String(query.location || "").trim();
  const category = String(query.category || "").trim();
  const minPrice = Number(query.minPrice || 0);
  const maxPrice = Number(query.maxPrice || 0);

  if (search) {
    const regex = new RegExp(escapeRegex(search), "i");
    match.$or = [
      { title: regex },
      { location: regex },
      { country: regex },
      { description: regex },
    ];
  }

  if (country) {
    match.country = new RegExp(escapeRegex(country), "i");
  }

  if (location) {
    match.location = new RegExp(escapeRegex(location), "i");
  }

  if (category) {
    match.category = category;
  }

  if (minPrice || maxPrice) {
    match.price = {};

    if (minPrice) {
      match.price.$gte = minPrice;
    }

    if (maxPrice) {
      match.price.$lte = maxPrice;
    }
  }

  return match;
}

function getSortStage(sort) {
  switch (sort) {
    case "lowest":
      return { price: 1, createdAt: -1 };
    case "highest":
      return { price: -1, createdAt: -1 };
    case "oldest":
      return { createdAt: 1 };
    case "rating":
      return { averageRating: -1, reviewCount: -1, createdAt: -1 };
    case "newest":
    default:
      return { createdAt: -1 };
  }
}

function normalizePageSize(limit) {
  const parsed = Number(limit);
  if (pageSizeOptions.includes(parsed)) {
    return parsed;
  }

  return defaultPageSize;
}

async function buildFavoriteSet(userId, listingIds) {
  if (!userId || !listingIds.length) {
    return new Set();
  }

  const favorites = await Favorite.find({
    user: userId,
    listing: { $in: listingIds },
  })
    .select("listing")
    .lean();

  return new Set(favorites.map((favorite) => String(favorite.listing)));
}

module.exports.index = async (req, res) => {
  const currentPage = Math.max(Number(req.query.page || 1), 1);
  const limit = normalizePageSize(req.query.limit);
  const skip = (currentPage - 1) * limit;
  const match = buildListingMatch(req.query);
  const sort = getSortStage(req.query.sort);

  const basePipeline = [
    { $match: match },
    {
      $lookup: {
        from: "reviews",
        localField: "reviews",
        foreignField: "_id",
        as: "reviewDocs",
      },
    },
    {
      $addFields: {
        averageRating: {
          $round: [{ $ifNull: [{ $avg: "$reviewDocs.rating" }, 0] }, 1],
        },
        reviewCount: { $size: "$reviewDocs" },
      },
    },
    {
      $project: {
        title: 1,
        image: 1,
        price: 1,
        location: 1,
        country: 1,
        category: 1,
        createdAt: 1,
        averageRating: 1,
        reviewCount: 1,
      },
    },
  ];

  const [countResult, listingResults, countryOptions, locationOptions] = await Promise.all([
    Listing.aggregate([...basePipeline, { $count: "total" }]),
    Listing.aggregate([...basePipeline, { $sort: sort }, { $skip: skip }, { $limit: limit }]),
    Listing.distinct("country"),
    Listing.distinct("location"),
  ]);

  const totalListings = countResult[0]?.total || 0;
  const totalPages = Math.max(Math.ceil(totalListings / limit), 1);
  const favoriteSet = await buildFavoriteSet(
    req.user?._id,
    listingResults.map((listing) => listing._id)
  );

  const allListings = listingResults.map((listing) => ({
    ...listing,
    isFavorite: favoriteSet.has(String(listing._id)),
  }));

  const queryWithoutPage = new URLSearchParams(
    Object.entries(req.query).filter(
      ([key, value]) => key !== "page" && value !== undefined && String(value).trim() !== ""
    )
  ).toString();

  res.render("listings/index.ejs", {
    allListings,
    categories,
    countryOptions: countryOptions.sort(),
    currentPage,
    filters: {
      category: String(req.query.category || ""),
      country: String(req.query.country || ""),
      location: String(req.query.location || ""),
      minPrice: String(req.query.minPrice || ""),
      maxPrice: String(req.query.maxPrice || ""),
      q: String(req.query.q || ""),
      sort: String(req.query.sort || "newest"),
    },
    limit,
    locationOptions: locationOptions.sort(),
    pageSizeOptions,
    pagination: {
      hasNextPage: currentPage < totalPages,
      hasPreviousPage: currentPage > 1,
      totalListings,
      totalPages,
    },
    queryWithoutPage,
  });
};

module.exports.renderNewForm = (req, res) => {
  res.render("listings/new.ejs", { categories });
};

module.exports.showListing = async (req, res) => {
  const { id } = req.params;

  const listing = await Listing.findById(id)
    .populate("owner", "username createdAt")
    .populate({
      path: "reviews",
      options: { sort: { createdAt: -1 } },
      populate: {
        path: "author",
        select: "username",
      },
    })
    .lean();

  if (!listing) {
    throw new ExpressError(404, "Listing not found");
  }

  const averageRating =
    listing.reviews.length > 0
      ? Number(
          (
            listing.reviews.reduce((sum, review) => sum + review.rating, 0) /
            listing.reviews.length
          ).toFixed(1)
        )
      : 0;

  let isFavorite = false;
  if (req.user) {
    isFavorite = Boolean(
      await Favorite.exists({
        user: req.user._id,
        listing: listing._id,
      })
    );
  }

  res.render("listings/show.ejs", {
    averageRating,
    isFavorite,
    listing,
  });
};

module.exports.createListing = async (req, res) => {
  const newListing = new Listing(req.body.listing);
  newListing.image = (await uploadImage(req.file)) || buildImageData(req.body.listing.imageUrl);
  newListing.owner = req.user._id;
  await newListing.save();
  req.flash("success", "Listing created successfully");
  res.redirect(`/listings/${newListing._id}`);
};

module.exports.renderEditForm = async (req, res) => {
  const { id } = req.params;
  const listing = await Listing.findById(id).lean();

  if (!listing) {
    throw new ExpressError(404, "Listing not found");
  }

  res.render("listings/edit.ejs", { categories, listing });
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
  await Favorite.deleteMany({ listing: id });
  await Listing.findByIdAndDelete(id);

  req.flash("success", "Listing deleted successfully");
  res.redirect("/listings");
};
