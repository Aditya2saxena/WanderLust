const express = require("express");
const router = express.Router();

const wrapAsync = require("../utils/wrapAsync.js");
const validateListing = require("../middleware/validateListing.js");
const isLoggedIn = require("../middleware/isLoggedIn.js");
const isOwner = require("../middleware/isOwner.js");
const listingController = require("../controllers/listing.controller.js");
const upload = require("../config/multer.js");

// Index Route -> GET /listings (public)
router.get("/", wrapAsync(listingController.index));

// New Route -> GET /listings/new (logged-in users only)
router.get("/new", isLoggedIn, listingController.renderNewForm);

// Show Route -> GET /listings/:id (public)
router.get("/:id", wrapAsync(listingController.showListing));

// Create Route -> POST /listings (logged-in users only)
router.post(
  "/",
  isLoggedIn,
  upload.single("imageFile"),
  validateListing,
  wrapAsync(listingController.createListing)
);

// Edit Route -> GET /listings/:id/edit (owner only)
router.get(
  "/:id/edit",
  isLoggedIn,
  wrapAsync(isOwner),
  wrapAsync(listingController.renderEditForm)
);

router.post(
  "/:id/edit",
  isLoggedIn,
  wrapAsync(isOwner),
  upload.single("imageFile"),
  validateListing,
  wrapAsync(listingController.updateListing)
);

// Update Route -> PUT /listings/:id (owner only)
router.put(
  "/:id",
  isLoggedIn,
  wrapAsync(isOwner),
  upload.single("imageFile"),
  validateListing,
  wrapAsync(listingController.updateListing)
);

// Delete Route -> DELETE /listings/:id (owner only)
router.post(
  "/:id/delete",
  isLoggedIn,
  wrapAsync(isOwner),
  wrapAsync(listingController.destroyListing)
);

router.delete(
  "/:id",
  isLoggedIn,
  wrapAsync(isOwner),
  wrapAsync(listingController.destroyListing)
);

module.exports = router;
