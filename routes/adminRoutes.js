const express = require("express");
const router = express.Router();
const passport = require("passport");
const adminController = require("../controllers/adminController");
const { upload } = require("../config/aws-s3");

// Use S3 upload middleware for admin profile images
const adminUpload = upload.single("profileImage");

router.get("/", (req, res) => {
  return res.redirect("/admin/dashboard");
});

router.get(
  "/add-admin",
  passport.checkAuthentication,
  adminController.add_admin
);
router.post(
  "/insertAdminData",
  adminUpload,
  passport.checkAuthentication,
  adminController.insertAdminData
);

router.get(
  "/dashboard",
  passport.checkAuthentication,
  adminController.adminpage
);
router.get(
  "/view-admin",
  passport.checkAuthentication,
  adminController.view_admin
);
router.get(
  "/delete-admin/:adId",
  passport.checkAuthentication,
  adminController.deleteAdmin
);
router.post(
  "/update-admin-data",
  adminUpload,
  passport.checkAuthentication,
  adminController.updateAdminData
);
router.get(
  "/change-password",
  passport.checkAuthentication,
  adminController.changePassword
);
router.post(
  "/check-change-password",
  passport.checkAuthentication,
  adminController.checkChangePassword
);
router.get("/logout", passport.checkAuthentication, adminController.logout);

module.exports = router;
