const express = require("express");
const router = express.Router();

const dashboardController = require("../controllers/dashboard.controller.js");
const isLoggedIn = require("../middleware/isLoggedIn.js");
const wrapAsync = require("../utils/wrapAsync.js");

router.get("/", isLoggedIn, wrapAsync(dashboardController.index));

module.exports = router;
