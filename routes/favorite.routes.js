const express = require("express");
const router = express.Router();

const favoriteController = require("../controllers/favorite.controller.js");
const isLoggedIn = require("../middleware/isLoggedIn.js");
const wrapAsync = require("../utils/wrapAsync.js");

router.get("/", isLoggedIn, wrapAsync(favoriteController.index));
router.post("/:id", isLoggedIn, wrapAsync(favoriteController.createFavorite));
router.post("/:id/delete", isLoggedIn, wrapAsync(favoriteController.deleteFavorite));

module.exports = router;
