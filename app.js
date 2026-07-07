require("dotenv").config();

const express = require("express");
const app = express();
const path = require("path");
const methodOverride = require("method-override");
const ejsMate = require("ejs-mate");
const flash = require("connect-flash");

const connectDB = require("./config/db.js");
const sessionConfig = require("./config/session.js");
const passport = require("./config/passport.js");

const pagesRouter = require("./routes/pages.routes.js");
const dashboardRouter = require("./routes/dashboard.routes.js");
const favoritesRouter = require("./routes/favorite.routes.js");
const listingsRouter = require("./routes/listing.routes.js");
const reviewsRouter = require("./routes/review.routes.js");
const userRouter = require("./routes/user.routes.js");
const Favorite = require("./models/favorite.js");

const notFound = require("./middleware/notFound.js");
const errorHandler = require("./middleware/errorHandler.js");

const PORT = process.env.PORT || 8080;

// Database
connectDB();

// View engine
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.engine("ejs", ejsMate);

// Core middleware
app.use(express.urlencoded({ extended: true }));
app.use(methodOverride("_method"));
app.use(express.static(path.join(__dirname, "/public")));

// Sessions, flash messages, authentication (must be registered before routes)
app.use(sessionConfig);
app.use(flash());
app.use(passport.initialize());
app.use(passport.session());

// Make auth/flash state available to every view
app.use(async (req, res, next) => {
  res.locals.currentUser = req.user;
  res.locals.success = req.flash("success");
  res.locals.error = req.flash("error");
  res.locals.favoriteCount = 0;
  res.locals.currentPath = req.path;

  if (req.user) {
    res.locals.favoriteCount = await Favorite.countDocuments({ user: req.user._id });
  }

  next();
});

// Routes
app.use("/", pagesRouter);
app.use("/dashboard", dashboardRouter);
app.use("/favorites", favoritesRouter);
app.use("/listings", listingsRouter);
app.use("/listings/:id/reviews", reviewsRouter);
app.use("/", userRouter);

// 404 + error handling (must stay last)
app.use(notFound);
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`server is listening to port ${PORT}`);
});
