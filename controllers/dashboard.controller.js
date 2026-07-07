const Listing = require("../models/listing.js");
const Review = require("../models/review.js");
const Favorite = require("../models/favorite.js");

module.exports.index = async (req, res) => {
  const userId = req.user._id;

  const [myListings, myReviews, myFavorites, totalListings, totalReviews, totalFavorites, avgRatingResult] =
    await Promise.all([
      Listing.find({ owner: userId })
        .sort({ createdAt: -1 })
        .select("title image price location country category createdAt")
        .lean(),
      Review.find({ author: userId })
        .sort({ createdAt: -1 })
        .populate({
          path: "listing",
          select: "title",
          options: { lean: true },
        })
        .select("comment rating createdAt listing")
        .lean(),
      Favorite.find({ user: userId })
        .sort({ createdAt: -1 })
        .populate({
          path: "listing",
          select: "title image price location country category",
          options: { lean: true },
        })
        .lean(),
      Listing.countDocuments({ owner: userId }),
      Review.countDocuments({ author: userId }),
      Favorite.countDocuments({ user: userId }),
      Listing.aggregate([
        { $match: { owner: userId } },
        {
          $lookup: {
            from: "reviews",
            localField: "reviews",
            foreignField: "_id",
            as: "reviewDocs",
          },
        },
        { $unwind: { path: "$reviewDocs", preserveNullAndEmptyArrays: false } },
        {
          $group: {
            _id: null,
            averageRating: { $avg: "$reviewDocs.rating" },
          },
        },
      ]),
    ]);

  const averageRating = avgRatingResult[0]?.averageRating || 0;

  res.render("dashboard/index.ejs", {
    averageRating,
    myFavorites: myFavorites.filter((favorite) => favorite.listing),
    myListings,
    myReviews: myReviews.filter((review) => review.listing),
    stats: {
      totalFavorites,
      totalListings,
      totalReviews,
    },
  });
};
