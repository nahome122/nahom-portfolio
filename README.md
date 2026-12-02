# Nahom Eshetu — Full-Stack Developer Portfolio

A full-stack personal developer portfolio and private Content Management System (`/admin`) built with **React**, **React Router**, **CSS3**, **Node.js**, **Express**, and **PostgreSQL / Supabase**, ready for **Vercel** deployment.

## Features

### Public Portfolio (`/`)
- **Responsive Navigation** with mobile drawer and live **Download CV** action.
- **Hero Section** with profile photo, availability indicator, role summary, social links, and CV download.
- **About Me** with biography, educational background, development interests, career goals, and dynamic statistics.
- **Work Experience** timeline with organization, position, employment type, dates, responsibilities, and technologies.
- **Technical Skills** organized into 5 categories (*Frontend Development*, *Backend Development*, *Database*, *Programming Languages*, *Tools and Technologies*) with icons and proficiency indicators.
- **Selected Projects** with category filters (*All*, *Featured*, *Web*, *Mobile*), project images, technologies, live demo, and GitHub links.
- **Certificates** showcase with certificate previews, issuing organization, issue date, and verification links.
- **Contact Section** with Email, WhatsApp, GitHub, LinkedIn, and a validated contact form persisted to the database.

### Private Admin Panel (`/admin`)
- Protected by backend authentication (`HttpOnly` JWT session cookies, `scrypt` password hashing).
- **Dashboard** displaying live database counts (projects, skills, certificates, experience records, and unread messages).
- **Profile Management** (name, title, availability, bio, education, interests, goals, profile photo upload, social links).
- **CV Management** (upload, replace, delete, and test public download).
- **Projects, Skills, Experience & Certificates CRUD** with image uploads and delete confirmations.
- **Contact & Inbox Management** (update public contact links and read/delete visitor messages).

## Local Development

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment variables**
   Copy `.env.example` to `.env` and fill in your values:
   ```bash
   cp .env.example .env
   ```
   Set at minimum `ADMIN_EMAIL`, `ADMIN_PASSWORD`, and `JWT_SECRET`.
   - Leave `DATABASE_URL` empty in local development to use the built-in local SQLite database (`data/portfolio.db`), or set `DATABASE_URL` to connect directly to **PostgreSQL / Supabase**.

3. **Run frontend and backend together**
   ```bash
   npm run dev
   ```
   - Public site: `http://localhost:5173`
   - Admin panel: `http://localhost:5173/admin`
   - Express API: `http://localhost:5000`

## Production Deployment (Vercel + Supabase)

1. Create a **Supabase** project and obtain:
   - `DATABASE_URL` (PostgreSQL connection string from *Project Settings -> Database*)
   - `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` (for persistent image and CV uploads in Supabase Storage)
2. Optionally run `supabase/schema.sql` in the Supabase SQL Editor (tables are also auto-created on first API request).
3. Push this repository to **GitHub** and import it into **Vercel**.
4. Configure the following Environment Variables in **Vercel Project Settings**:
   - `NODE_ENV=production`
   - `DATABASE_URL`
   - `SUPABASE_URL`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `SUPABASE_MEDIA_BUCKET=portfolio-media`
   - `SUPABASE_CV_BUCKET=portfolio-cv`
   - `ADMIN_EMAIL`
   - `ADMIN_PASSWORD`
   - `JWT_SECRET`
5. Deploy (`vercel.json` automatically builds `dist/` and routes `/api/*` to the Express serverless function in `api/index.js`).

### Contact form email (EmailJS)

1. In EmailJS, create an email service and a template. Set the template's **To Email** to `{{to_email}}`, **Reply To** to `{{reply_to}}`, **Subject** to `{{subject}}`, and include `{{from_name}}`, `{{from_email}}`, `{{subject}}`, and `{{message}}` in the email body. Connect the template to the email service's verified sender.
2. Set `CONTACT_EMAIL=nahomeshetu674@gmail.com` and the `EMAILJS_SERVICE_ID`, `EMAILJS_TEMPLATE_ID`, and `EMAILJS_PUBLIC_KEY` environment variables in `.env` for local development and in Vercel for each deployment environment. `EMAILJS_PRIVATE_KEY` is optional and must remain server-side.
3. Keep all EmailJS variables out of `VITE_*` variables. The form includes a server-validated honeypot for basic bot protection; stronger CAPTCHA protection requires adding a CAPTCHA widget and sending its token with the request.
4. The form sends email through the server and separately archives successfully delivered messages in the admin inbox. If EmailJS is not configured or delivery fails, the form reports an error instead of claiming success.
