require("dotenv").config();

const mongoose = require("mongoose");
const initData = require("./data.js");
const Listing = require("../models/listing.js");
const User = require("../models/user.js");
const connectDB = require("../config/db.js");
const { inferCategory } = require("../utils/listingOptions.js");

const DEMO_USERNAME = process.env.DEMO_USER_USERNAME || "demo";
const DEMO_EMAIL = process.env.DEMO_USER_EMAIL || "demo@wanderlust.com";
const DEMO_PASSWORD = process.env.DEMO_USER_PASSWORD || "Demo@12345";

/**
 * Finds the demo user if it already exists, otherwise creates it.
 * Using findOne + save (rather than a raw insert) ensures the User
 * model's pre-save bcrypt hashing hook still runs, and re-running the
 * seed script never throws a duplicate-key error on username/email.
 */
async function findOrCreateDemoUser() {
  let demoUser = await User.findOne({ username: DEMO_USERNAME });

  if (demoUser) {
    console.log(`Using existing demo user "${DEMO_USERNAME}" as owner for seeded listings`);
    return demoUser;
  }

  demoUser = new User({
    username: DEMO_USERNAME,
    email: DEMO_EMAIL,
    password: DEMO_PASSWORD,
  });
  await demoUser.save();

  console.log(
    `Created demo user "${DEMO_USERNAME}" (login with this username and the password ` +
      `from DEMO_USER_PASSWORD, or "${DEMO_PASSWORD}" by default — change this in production)`
  );

  return demoUser;
}

const initDB = async () => {
  await connectDB();

  const demoUser = await findOrCreateDemoUser();

  const listingsWithOwner = initData.data.map((listing) => ({
    ...listing,
    category: listing.category || inferCategory(listing),
    owner: demoUser._id,
  }));

  await Listing.deleteMany({});
  await Listing.insertMany(listingsWithOwner);

  // Backward compatibility: if this script ever runs without the delete step
  // above (or against a database that already has listings created before
  // authentication existed), make sure nothing is left without an owner.
  const legacyFix = await Listing.updateMany(
    { $or: [{ owner: { $exists: false } }, { owner: null }] },
    { $set: { owner: demoUser._id } }
  );
  if (legacyFix.modifiedCount > 0) {
    console.log(
      `Assigned demo user as owner to ${legacyFix.modifiedCount} pre-existing listing(s) that had no owner`
    );
  }

  await Listing.updateMany(
    { $or: [{ category: { $exists: false } }, { category: null }, { category: "" }] },
    [{ $set: { category: "Unique Stays" } }]
  );

  console.log(
    `Data was initialized: ${listingsWithOwner.length} listings, all owned by "${demoUser.username}"`
  );

  await mongoose.connection.close();
};

initDB();
