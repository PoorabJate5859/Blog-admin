const AWS = require("aws-sdk");
const multer = require("multer");
const multerS3 = require("multer-s3");

// Configure AWS
AWS.config.update({
  accessKeyId: process.env.AWS_ACCESS_KEY_ID,
  secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  region: process.env.AWS_REGION || "us-east-1",
});

const s3 = new AWS.S3();

// Multer configuration for S3
const upload = multer({
  storage: multerS3({
    s3: s3,
    bucket: process.env.S3_BUCKET_NAME,
    acl: "public-read",
    key: function (req, file, cb) {
      // Generate unique filename with timestamp
      const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
      const folder = req.route.path.includes("/admin")
        ? "admins"
        : req.route.path.includes("/category")
        ? "categories"
        : "blogs";
      cb(null, `${folder}/${file.fieldname}-${uniqueSuffix}`);
    },
    contentType: multerS3.AUTO_CONTENT_TYPE,
  }),
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  },
  fileFilter: (req, file, cb) => {
    // Check file type
    if (file.mimetype.startsWith("image/")) {
      cb(null, true);
    } else {
      cb(new Error("Only image files are allowed!"), false);
    }
  },
});

// Helper function to delete file from S3
const deleteFileFromS3 = async (fileUrl) => {
  try {
    const key = fileUrl.split("/").slice(-2).join("/"); // Get folder/filename from URL
    await s3
      .deleteObject({
        Bucket: process.env.S3_BUCKET_NAME,
        Key: key,
      })
      .promise();
    console.log(`File deleted from S3: ${key}`);
  } catch (error) {
    console.error("Error deleting file from S3:", error);
  }
};

// Helper function to generate public URL
const getPublicUrl = (fileKey) => {
  return `https://${process.env.S3_BUCKET_NAME}.s3.${
    process.env.AWS_REGION || "us-east-1"
  }.amazonaws.com/${fileKey}`;
};

module.exports = {
  upload,
  deleteFileFromS3,
  getPublicUrl,
  s3,
};
