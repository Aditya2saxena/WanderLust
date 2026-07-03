const ExpressError = require("../utils/ExpressError.js");
const multer = require("multer");

function errorHandler(err, req, res, next) {
  if (err.name === "CastError") {
    err = new ExpressError(400, "Invalid listing ID");
  }

  if (err instanceof multer.MulterError) {
    err = new ExpressError(400, "Image upload failed. Keep files under 5 MB.");
  }

  if (err.message === "Only image uploads are allowed") {
    err = new ExpressError(400, err.message);
  }

  const { statusCode = 500, message = "Something went wrong" } = err;

  if (statusCode >= 500) {
    console.error(err);
  }

  if (res.headersSent) {
    return next(err);
  }

  res.status(statusCode).render("error.ejs", { message });
}

module.exports = errorHandler;
