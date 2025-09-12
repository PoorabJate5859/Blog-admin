const Blog = require("../models/blog");
const Category = require("../models/category");
const fs = require("fs");
const path = require("path");
const { deleteFileFromS3 } = require("../config/aws-s3");

module.exports.add_blog = async (req, res) => {
  try {
    let categories = await Category.find({});
    return res.render("blog/add-blog", {
      categories,
      admin: req.user,
    });
  } catch (err) {
    console.log(err);
    return res.redirect("back");
  }
};

module.exports.insertBlogData = async (req, res) => {
  try {
    if (!req.file) {
      req.flash("error", "Blog image is required");
      return res.redirect("back");
    }
    req.body.blogImage = req.file.location; // S3 URL
    req.body.authorName = req.body.authorName;
    req.body.author = req.user._id;
    let blog = await Blog.create(req.body);
    if (blog) {
      req.flash("success", "Blog post added successfully");
    } else {
      req.flash("error", "Failed to add blog post");
    }
    return res.redirect("/blog/add-blog");
  } catch (err) {
    console.log(err);
    req.flash("error", "An error occurred");
    return res.redirect("back");
  }
};

module.exports.view_blog = async (req, res) => {
  try {
    let blogs = await Blog.find({}).populate("author").populate("category");
    return res.render("blog/view-blog", {
      blogs,
    });
  } catch (err) {
    console.log(err);
    return res.redirect("back");
  }
};

module.exports.deleteBlog = async (req, res) => {
  try {
    let blog = await Blog.findById(req.params.id);
    if (blog.blogImage) {
      // Delete from S3 if it's an S3 URL, otherwise delete from local storage
      if (blog.blogImage.startsWith("https://")) {
        await deleteFileFromS3(blog.blogImage);
      } else {
        fs.unlinkSync(path.join(__dirname, "..", blog.blogImage));
      }
    }
    await Blog.findByIdAndDelete(req.params.id);
    req.flash("success", "Blog post deleted successfully");
    return res.redirect("back");
  } catch (err) {
    console.log(err);
    req.flash("error", "An error occurred");
    return res.redirect("back");
  }
};

module.exports.update_blog = async (req, res) => {
  try {
    let blog = await Blog.findById(req.params.id);
    let categories = await Category.find({});
    return res.render("blog/update-blog", {
      blog,
      categories,
    });
  } catch (err) {
    console.log(err);
    return res.redirect("back");
  }
};

module.exports.updateBlogData = async (req, res) => {
  try {
    if (req.file) {
      let oldBlog = await Blog.findById(req.body.id);
      if (oldBlog.blogImage) {
        // Delete old image from S3 if it's an S3 URL, otherwise delete from local storage
        if (oldBlog.blogImage.startsWith("https://")) {
          await deleteFileFromS3(oldBlog.blogImage);
        } else {
          fs.unlinkSync(path.join(__dirname, "..", oldBlog.blogImage));
        }
      }
      req.body.blogImage = req.file.location; // S3 URL
    }
    await Blog.findByIdAndUpdate(req.body.id, req.body);
    req.flash("success", "Blog post updated successfully");
    return res.redirect("/blog/view-blog");
  } catch (err) {
    console.log(err);
    req.flash("error", "An error occurred");
    return res.redirect("back");
  }
};
