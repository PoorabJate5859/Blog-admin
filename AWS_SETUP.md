# AWS S3 Setup Guide for BlogSphere Admin

This guide will help you set up AWS S3 for file uploads in your BlogSphere Admin application.

## Prerequisites

1. AWS Account
2. AWS CLI installed (optional but recommended)

## Step 1: Create an S3 Bucket

1. **Log in to AWS Console**

   - Go to [AWS Console](https://aws.amazon.com/console/)
   - Sign in to your account

2. **Navigate to S3**

   - Search for "S3" in the services search bar
   - Click on "S3" to open the service

3. **Create a New Bucket**
   - Click "Create bucket"
   - Enter a unique bucket name (e.g., `blogsphere-admin-uploads`)
   - Choose your preferred region (e.g., `us-east-1`)
   - **Important**: Uncheck "Block all public access" since we need public read access for uploaded images
   - Check the acknowledgment box for public access
   - Click "Create bucket"

## Step 2: Configure Bucket Policy

1. **Go to your bucket**

   - Click on your newly created bucket name

2. **Navigate to Permissions tab**

   - Click on the "Permissions" tab

3. **Edit Bucket Policy**
   - Scroll down to "Bucket policy"
   - Click "Edit"
   - Add the following policy (replace `YOUR_BUCKET_NAME` with your actual bucket name):

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "PublicReadGetObject",
      "Effect": "Allow",
      "Principal": "*",
      "Action": "s3:GetObject",
      "Resource": "arn:aws:s3:::YOUR_BUCKET_NAME/*"
    }
  ]
}
```

4. **Save the policy**

## Step 3: Create IAM User for Application Access

1. **Navigate to IAM**

   - Go to AWS Console
   - Search for "IAM" and click on it

2. **Create New User**

   - Click "Users" in the left sidebar
   - Click "Create user"
   - Enter username (e.g., `blogsphere-admin-s3-user`)
   - Click "Next"

3. **Attach Policies**
   - Click "Attach policies directly"
   - Search for and select "AmazonS3FullAccess" (for simplicity)
   - Or create a custom policy with minimal permissions:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "s3:PutObject",
        "s3:PutObjectAcl",
        "s3:GetObject",
        "s3:DeleteObject"
      ],
      "Resource": "arn:aws:s3:::YOUR_BUCKET_NAME/*"
    }
  ]
}
```

4. **Create User**

   - Click "Next"
   - Review and click "Create user"

5. **Create Access Keys**
   - Click on your newly created user
   - Go to "Security credentials" tab
   - Click "Create access key"
   - Choose "Application running outside AWS"
   - Click "Next"
   - Add a description (optional)
   - Click "Create access key"
   - **Important**: Copy the Access Key ID and Secret Access Key immediately

## Step 4: Environment Variables

Add these environment variables to your Vercel deployment:

```
AWS_ACCESS_KEY_ID=your_access_key_id_here
AWS_SECRET_ACCESS_KEY=your_secret_access_key_here
AWS_REGION=us-east-1
S3_BUCKET_NAME=your_bucket_name_here
```

## Step 5: Test Your Setup

1. Deploy your application to Vercel
2. Try uploading an image through the admin panel
3. Check your S3 bucket to verify files are being uploaded
4. Verify that uploaded images are accessible via their public URLs

## Security Best Practices

1. **Use IAM Roles** (for EC2/ECS deployments)
2. **Rotate Access Keys** regularly
3. **Use Least Privilege** - only grant necessary S3 permissions
4. **Enable CloudTrail** for audit logging
5. **Set up S3 lifecycle policies** for cost optimization

## Troubleshooting

### Common Issues:

1. **403 Forbidden Error**

   - Check bucket policy is correctly configured
   - Verify IAM user has proper permissions
   - Ensure bucket allows public read access

2. **Access Denied Error**

   - Verify AWS credentials are correct
   - Check IAM user permissions
   - Ensure region matches your bucket region

3. **Images Not Loading**
   - Check bucket policy allows public read
   - Verify file URLs are correctly formed
   - Check CORS configuration if needed

### CORS Configuration (if needed):

If you encounter CORS issues, add this CORS configuration to your S3 bucket:

```json
[
  {
    "AllowedHeaders": ["*"],
    "AllowedMethods": ["GET", "PUT", "POST", "DELETE"],
    "AllowedOrigins": ["*"],
    "ExposeHeaders": []
  }
]
```

## Cost Optimization

1. **Set up S3 Lifecycle Rules** to transition old files to cheaper storage classes
2. **Monitor usage** with AWS Cost Explorer
3. **Use CloudFront** for better performance and lower costs for high-traffic applications

---

**Note**: Keep your AWS credentials secure and never commit them to version control. Always use environment variables for production deployments.
