const express = require("express");
const router = express.Router();

const pagesController = require("../controllers/pages.controller.js");

router.get("/", pagesController.home);
router.get("/privacy", pagesController.privacy);
router.get("/terms", pagesController.terms);

module.exports = router;
