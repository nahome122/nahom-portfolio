# Nahom Eshetu — React Developer Portfolio

A responsive personal portfolio built with React, Vite, CSS, and Lucide icons.

## Requirements
- Node.js LTS
- npm
- VS Code (recommended)

## 1. Open the project
Extract the ZIP file, then open the `react-developer-portfolio` folder in VS Code.

## 2. Install dependencies
Open the VS Code terminal in the project folder and run:

```bash
npm install
```

## 3. Run locally
```bash
npm run dev
```

Open the local URL shown by Vite, usually `http://localhost:5173`.

## 4. Customize your information
Open `src/App.jsx` and update:
- Intro text and biography
- Skills list
- Project titles, descriptions, tags, and links
- GitHub and LinkedIn URLs
- Contact email: replace `your-email@example.com` with your real email

The education bureau GitHub link is prefilled as `https://github.com/nahome122/education-bureau`. Change it if your repository URL differs.

## 5. Test the production build
```bash
npm run build
```
Vite creates the deployable site in the `dist` folder.

## 6. Deploy to Vercel
1. Push this project to a GitHub repository.
2. Sign in to Vercel with GitHub.
3. Select **Add New → Project** and import the portfolio repository.
4. Keep the framework preset as **Vite**.
5. Set the root directory to `./` if `package.json` is at the repository root.
6. Build command: `npm run build`
7. Output directory: `dist`
8. Click **Deploy**.

After deployment, future pushes to the connected GitHub branch trigger automatic deployments.

## Notes
- No backend or database is needed for this static portfolio.
- The email button opens the visitor's email application. Replace the placeholder email.
- LinkedIn currently points to the LinkedIn homepage; replace it with your profile URL.
- Google Fonts are loaded online. The site still uses fallback fonts if they are unavailable.
# nahom-portfolio
