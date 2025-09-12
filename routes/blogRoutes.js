const express = require("express");
const router = express.Router();
const blogController = require("../controllers/blogController");
const Blog = require("../models/blog");
const { upload } = require("../config/aws-s3");

// Use S3 upload middleware for blog images
const blogUpload = upload.single("blogImage");

router.get("/add-blog", blogController.add_blog);
router.post("/insertBlogData", blogUpload, blogController.insertBlogData);
router.get("/view-blog", blogController.view_blog);
router.get("/delete-blog/:id", blogController.deleteBlog);
router.get("/update-blog/:id", blogController.update_blog);
router.post("/update-blog-data", blogUpload, blogController.updateBlogData);

module.exports = router;
