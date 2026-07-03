const express = require("express");
const router = express.Router();
const passport = require("passport");

const wrapAsync = require("../utils/wrapAsync.js");
const saveRedirectUrl = require("../middleware/saveRedirectUrl.js");
const userController = require("../controllers/user.controller.js");

router.get("/register", userController.renderRegisterForm);
router.post("/register", wrapAsync(userController.register));

router.get("/login", saveRedirectUrl, userController.renderLoginForm);
router.post(
  "/login",
  saveRedirectUrl,
  passport.authenticate("local", {
    failureRedirect: "/login",
    failureFlash: true,
  }),
  userController.login
);

router.get("/logout", userController.logout);

module.exports = router;
