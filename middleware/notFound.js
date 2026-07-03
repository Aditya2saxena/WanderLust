const ExpressError = require("../utils/ExpressError.js");

function notFound(req, res, next) {
  next(new ExpressError(404, "Page Not Found"));
}

module.exports = notFound;
