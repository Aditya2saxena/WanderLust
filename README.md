# WanderLust

WanderLust is a full-stack property listing platform built with Node.js, Express.js, MongoDB, Mongoose, EJS, and Bootstrap.

## Features

- Create, view, edit, and delete property listings
- User registration, login, logout, and listing ownership checks
- Server-side form validation and custom error handling
- Reusable EJS layouts with responsive Bootstrap UI
- MongoDB-backed data storage using Mongoose

## Tech Stack

- Node.js
- Express.js
- MongoDB
- Mongoose
- EJS
- Bootstrap 5
- Passport.js
- Express Session

## Local Setup

1. Install dependencies:
   `npm install`
2. Start MongoDB locally.
3. Optional: seed demo data:
   `npm run seed`
4. Run the app:
   `npm start`
5. Open:
   `http://localhost:8080`

## Environment Variables

- `MONGO_URL`
- `PORT`

Example:

`MONGO_URL=mongodb://127.0.0.1:27017/wanderlust`

## Project Roadmap

- [x] Phase 1 - Cleanup
- [x] Phase 2 - MVC
- [ ] Phase 3 - Authentication
- [ ] Phase 4 - Reviews & Ratings
- [ ] Phase 5 - Cloudinary + Multer
- [ ] Phase 6 - Search + Filters + Pagination
- [ ] Phase 7 - Security (Helmet, Joi, Sanitization, Rate Limiting)
- [ ] Phase 8 - Performance & Testing
- [ ] Phase 9 - Deployment (MongoDB Atlas + Render)

Current note:
Authentication setup has already started in the codebase with `User` model, session config, Passport wiring, and login/register routes. The next step is to finish protecting the full auth flow and polish validations/views.

## Deployment Notes

To create a resume-ready public link:

1. Push this project to GitHub.
2. Create a free MongoDB Atlas database and copy the connection string.
3. Deploy the app on Render or Railway.
4. Use the included `render.yaml` if deploying on Render.
5. Add environment variables:
   - `MONGO_URL`
   - `PORT` provided by the platform

Suggested resume link format:

`Live Demo: https://your-app-name.onrender.com`
