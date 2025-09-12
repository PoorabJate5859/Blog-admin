const express = require("express");
const router = express.Router();
const categoryController = require("../controllers/categoryController");
const Category = require("../models/category");
const { upload } = require("../config/aws-s3");

// Use S3 upload middleware for category images
const categoryUpload = upload.single("profileImage");

router.get("/add-category", categoryController.add_category);
router.post(
  "/insert-category-data",
  categoryUpload,
  categoryController.insertCategoryData
);
router.get("/view-category", categoryController.view_category);
router.get("/delete-category/:id", categoryController.deleteCategory);
router.get("/update-category/:id", categoryController.update_category);
router.post(
  "/update-category-data",
  categoryUpload,
  categoryController.updateCategoryData
);

module.exports = router;
