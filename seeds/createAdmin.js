const mongoose = require("mongoose");
const path = require("path");
const Admin = require("../models/Admin");

const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1/blog-admin-db";

function getArg(name, fallback) {
  const prefix = `--${name}=`;
  const arg = process.argv.find((a) => a.startsWith(prefix));
  return arg ? arg.slice(prefix.length) : fallback;
}

async function main() {
  await mongoose.connect(MONGO_URI);

  const firstName = getArg("firstName", "Admin");
  const lastName = getArg("lastName", "User");
  const email = getArg("email", "admin@example.com");
  const password = getArg("password", "Admin@12345");
  const contactNumber = getArg("contactNumber", "0000000000");
  const gender = getArg("gender", "other");
  const description = getArg("description", "Seed admin user");
  const profileImage = getArg(
    "profileImage",
    path.posix.join("/uploads/admins", "default.png")
  );

  const existing = await Admin.findOne({ email });
  if (existing) {
    console.log(`Admin already exists for email: ${email}`);
    await mongoose.disconnect();
    return;
  }

  const admin = new Admin({
    firstName,
    lastName,
    email,
    password,
    contactNumber,
    gender,
    hobby: [],
    description,
    profileImage,
  });

  await admin.save();
  console.log("Seed admin created:");
  console.log({ email, password });
  await mongoose.disconnect();
}

main().catch(async (err) => {
  console.error(err);
  try {
    await mongoose.disconnect();
  } catch {}
  process.exit(1);
});
