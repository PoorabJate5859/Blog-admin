const express = require("express");
const router = express.Router();
const passport = require("passport");
const adminController = require("../controllers/adminController");

console.log("Main router loaded");

router.get("/login", adminController.loginpage);
router.post(
  "/login",
  passport.authenticate("admin-local", {
    failureRedirect: "/login",
    successRedirect: "/admin/dashboard",
  })
);

router.get("/", (req, res) => {
  return res.redirect("/login");
});

router.use("/admin", passport.checkAuthentication, require("./adminRoutes"));
router.use(
  "/category",
  passport.checkAuthentication,
  require("./categoryRoutes")
);
router.use("/blog", passport.checkAuthentication, require("./blogRoutes"));

module.exports = router;
