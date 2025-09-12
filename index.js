// Load environment variables for local development
if (process.env.NODE_ENV !== "production") {
  require("dotenv").config();
}

const express = require("express");
const path = require("path");
const mongoose = require("mongoose");
const session = require("express-session");
const passport = require("passport");
const passportLocal = require("./config/passport-local");
const passportUser = require("./config/passport-user");
const flash = require("connect-flash");
const fs = require("fs");

const app = express();
const port = process.env.PORT || 8000;

// Trust proxy for production deployment
app.set("trust proxy", 1);

const uploadsDirs = ["admins", "categories", "blogs"];
uploadsDirs.forEach((dir) => {
  const dirPath = path.join(__dirname, "uploads", dir);
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
});

mongoose
  .connect(process.env.MONGODB_URI || "mongodb://127.0.0.1/blog-admin-db")
  .then(() => console.log("DB connected"))
  .catch((err) => console.log("DB connection error:", err));

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));
app.use("/assets", express.static(path.join(__dirname, "public/assets")));
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

app.use(
  session({
    name: "blog-admin",
    secret: process.env.SESSION_SECRET || "supersecret",
    resave: false,
    saveUninitialized: false,
    cookie: {
      maxAge: 1000 * 60 * 100,
      secure: process.env.NODE_ENV === "production",
      httpOnly: true,
      sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
    },
  })
);

app.use(passport.initialize());
app.use(passport.session());
app.use(passport.setAuthenticatedUser);

app.use(flash());
app.use((req, res, next) => {
  res.locals.flash = {
    success: req.flash("success"),
    error: req.flash("error"),
  };
  next();
});

const mainRouter = require("./routes");
const userRoutes = require("./routes/userRoutes");

app.use("/", mainRouter);
app.use("/user", userRoutes);

// Error handling middleware
app.use((err, req, res, next) => {
  console.error("Error:", err.stack);
  res.status(500).render("error", {
    message:
      process.env.NODE_ENV === "production"
        ? "Something went wrong!"
        : err.message,
    error: process.env.NODE_ENV === "production" ? {} : err,
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).render("error", {
    message: "Page not found",
    error: {},
  });
});

app.listen(port, (err) => {
  if (err) {
    console.error("Server error:", err);
    process.exit(1);
  }
  console.log(`Server is running on port: ${port}`);
  console.log(`Environment: ${process.env.NODE_ENV || "development"}`);
});
