const session = require("express-session");
const MongoStore = require("connect-mongo");

const MONGO_URL =
  process.env.MONGO_URL || "mongodb://127.0.0.1:27017/wanderlust";
const SESSION_SECRET =
  process.env.SESSION_SECRET || "wanderlust-development-session-secret";

if (!process.env.SESSION_SECRET) {
  console.warn(
    "WARNING: SESSION_SECRET is not set in the environment. Using a development default; set SESSION_SECRET before deploying to production."
  );
}

const store = MongoStore.create({
  mongoUrl: MONGO_URL,
  touchAfter: 24 * 3600,
});

store.on("error", (err) => {
  console.error("Session store error:", err);
});

const ONE_WEEK_MS = 7 * 24 * 60 * 60 * 1000;

const sessionConfig = {
  store,
  name: "wanderlust.sid",
  secret: SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    expires: new Date(Date.now() + ONE_WEEK_MS),
    maxAge: ONE_WEEK_MS,
  },
};

module.exports = session(sessionConfig);
