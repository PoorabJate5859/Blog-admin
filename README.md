## Blog Admin

Node.js + Express + EJS admin dashboard for managing blogs, categories, and users. Uses Passport for admin/user auth, MongoDB via Mongoose, file uploads with Multer, and Material Dashboard UI.

### Features

- **Admin auth**: Passport local strategy, sessions, flash messages
- **User auth**: Register/login/logout, protected profile
- **Blog management**: Create, update, delete, list blogs with image upload
- **Category management**: Create, update, delete, list categories with image upload
- **Admin management**: Create, update, delete, list admins with profile image
- **Views**: EJS templates for admin and user-facing pages
- **Static assets**: Material Dashboard CSS/JS in `public/`

### Tech Stack

- **Runtime**: Node.js (LTS recommended, e.g. 18+)
- **Framework**: Express 4
- **DB**: MongoDB (Mongoose 7)
- **Auth**: Passport (local strategies for admin and user)
- **Views**: EJS
- **Uploads**: Multer (stores to `uploads/`)

### Prerequisites

- Node.js 18+ and npm
- MongoDB running locally

### Getting Started

1. Install dependencies:
   ```bash
   npm install
   ```
2. Start MongoDB (if not already running).
3. Run the app (uses nodemon):
   ```bash
   npm start
   ```
4. Open `http://localhost:8000` (redirects to admin login).

By default the app connects to `mongodb://127.0.0.1/blog-admin-db` and listens on port `8000`.

### Environment Configuration

The app now uses environment variables with fallback defaults:

- `MONGODB_URI` (default: `mongodb://127.0.0.1/blog-admin-db`)
- `PORT` (default: `8000`)
- `SESSION_SECRET` (default: `supersecret`)

For local development, create a `.env` file in the root directory:

```bash
MONGODB_URI=mongodb://127.0.0.1/blog-admin-db
PORT=8000
SESSION_SECRET=your-secret-key
```

For production deployment, set these as environment variables in your hosting platform.

## Vercel Deployment

This project is configured for deployment on Vercel:

### Prerequisites

1. Vercel account
2. MongoDB Atlas cluster (for production database)

### Deployment Steps

1. **Fork/Clone this repository**

2. **Set up MongoDB Atlas:**

   - Create a MongoDB Atlas account
   - Create a new cluster
   - Get your connection string (format: `mongodb+srv://username:password@cluster.mongodb.net/blog-admin-db`)

3. **Deploy to Vercel:**

   ```bash
   npm install -g vercel
   vercel
   ```

   Or connect your GitHub repository directly in Vercel dashboard.

4. **Configure Environment Variables in Vercel:**

   - Go to your project settings in Vercel dashboard
   - Navigate to "Environment Variables"
   - Add the following variables:
     - `MONGODB_URI`: Your MongoDB Atlas connection string
     - `SESSION_SECRET`: A secure random string for session management
     - `NODE_ENV`: Set to `production`
     - `AWS_ACCESS_KEY_ID`: Your AWS access key ID
     - `AWS_SECRET_ACCESS_KEY`: Your AWS secret access key
     - `AWS_REGION`: Your AWS region (e.g., `us-east-1`)
     - `S3_BUCKET_NAME`: Your S3 bucket name for file uploads

5. **Redeploy:**
   - After adding environment variables, trigger a new deployment

### Important Notes for Vercel Deployment

- **File Uploads**: The app now uses AWS S3 for file uploads in production. Configure AWS credentials in Vercel environment variables.
- **Database**: Use MongoDB Atlas or another cloud MongoDB service for production.
- **Sessions**: Secure cookies are configured for production with HTTPS requirements.
- **AWS S3 Setup**: Create an S3 bucket and configure the required environment variables for file uploads to work.

### Scripts

```json
{
  "start": "node index.js",
  "dev": "nodemon index.js"
}
```

### Project Structure

```
config/                  # DB and Passport strategies
controllers/             # Route handlers (admin, blog, category, user)
models/                  # Mongoose models
routes/                  # Express routers
public/                  # Material Dashboard assets (CSS/JS/images)
uploads/                 # Multer upload targets (admins, blogs, categories)
views/                   # EJS templates (admin and user)
index.js                 # App entrypoint
```

### Key Routes

- **Root & Auth (admin)**

  - GET `/login` – admin login page
  - POST `/login` – admin login (passport `admin-local`)
  - GET `/` – redirects to `/login`
  - GET `/admin/logout` – logout admin

- **Admin area** (requires admin auth)

  - GET `/admin/dashboard`
  - GET `/admin/add-admin`, POST `/admin/insertAdminData`
  - GET `/admin/view-admin`
  - GET `/admin/delete-admin/:adId`
  - GET `/admin/change-password`, POST `/admin/check-change-password`
  - POST `/admin/update-admin-data`

- **Categories** (requires admin auth)

  - GET `/category/add-category`, POST `/category/insert-category-data`
  - GET `/category/view-category`
  - GET `/category/delete-category/:id`
  - GET `/category/update-category/:id`, POST `/category/update-category-data`

- **Blogs** (requires admin auth)

  - GET `/blog/add-blog`, POST `/blog/insertBlogData`
  - GET `/blog/view-blog`
  - GET `/blog/delete-blog/:id`
  - GET `/blog/update-blog/:id`, POST `/blog/update-blog-data`

- **User**
  - GET `/user/register`, POST `/user/register`
  - GET `/user/login`, POST `/user/login` (passport `user-local`)
  - GET `/user/logout`
  - GET `/user/profile` (requires user auth)
  - GET `/user/blogs` – list blogs (public)
  - GET `/user/blogs/:id` – blog detail (public)

Static assets are served from `/assets` and uploaded files from `/uploads`.

### File Uploads

- Admin avatar field name: `profileImage` → `uploads/admins/`
- Category image field name: `profileImage` → `uploads/categories/`
- Blog image field name: `blogImage` → `uploads/blogs/`

Directories are auto-created at startup if missing.

### Creating the First Admin

Because admin pages are protected, you need an initial admin account:

- Option A: Insert a document directly into the `admins` collection in MongoDB (respecting the model fields and password hashing used in `Admin` model/controller).
- Option B: Temporarily expose an admin creation route without auth in development, then remove it after creating the first admin.

### Security Notes

- Replace the default session secret and move secrets/URIs to environment variables.
- Set cookie flags (secure, sameSite) for production behind HTTPS.
- Validate and sanitize upload types and sizes.

### License

ISC

### Acknowledgements

- UI assets based on Creative Tim Material Dashboard.
