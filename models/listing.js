const mongoose = require("mongoose");
const Schema = mongoose.Schema;
const Review = require("./review.js");
const { categories } = require("../utils/listingOptions.js");

const defaultImageUrl =
  "https://images.unsplash.com/photo-1625505826533-5c80aca7d157?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MTJ8fGdvYXxlbnwwfHwwfHx8MA%3D%3D&auto=format&fit=crop&w=800&q=60";

const listingSchema = new Schema(
{
  title: {
    type: String,
    required: true,
    trim: true,
    index: true,
  },
  description: {
    type: String,
    required: true,
    trim: true,
  },
  image: {
    url: {
      type: String,
      default: defaultImageUrl,
      set: (v) => (v === "" ? defaultImageUrl : v),
    },
    filename: {
      type: String,
      default: "listingimage",
    },
  },
  price: {
    type: Number,
    required: true,
    min: 0,
  },
  location: {
    type: String,
    required: true,
    trim: true,
    index: true,
  },
  country: {
    type: String,
    required: true,
    trim: true,
    index: true,
  },
  category: {
    type: String,
    required: true,
    trim: true,
    enum: categories,
    default: "Unique Stays",
    index: true,
  },
  owner: {
    type: Schema.Types.ObjectId,
    ref: "User",
    index: true,
  },
  reviews: [
    {
      type: Schema.Types.ObjectId,
      ref: "Review",
    },
  ],
},
{ timestamps: true }
);

listingSchema.index({ price: 1 });
listingSchema.index({ createdAt: -1 });

listingSchema.post("findOneAndDelete", async (listing) => {
  if (listing && listing.reviews.length) {
    await Review.deleteMany({ _id: { $in: listing.reviews } });
  }
});

const Listing = mongoose.model("Listing", listingSchema);
module.exports = Listing;
