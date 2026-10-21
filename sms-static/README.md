# School Management System (static demo)

Plain HTML, CSS and JavaScript. No build step, no server.

- Open `index.html` to start. Demo login: `admin@sms.test` / `Password123!`
- Data is saved in the visitor's own browser (localStorage). Each device has its own data.
- Works on phones, iPad and desktop. On phones and iPad the menu opens with the ☰ button.

## Put it online (GitHub + Vercel)

1. GitHub: create a new repository (choose **Private**), then **Add file > Upload files**.
   Drag in everything INSIDE this folder (not the zip), so `index.html` is at the top level. Commit.
2. Vercel: sign in with GitHub, **Add New > Project**, import the repository.
   Framework Preset: **Other**. Leave Build Command and Output Directory empty. Click **Deploy**.
3. Every time you upload changed files to GitHub, Vercel redeploys automatically.

## Important

- The login is a demo. The password is written in `app.js` and anyone can open the site's pages, so do NOT enter real student data on a public link.
- Real logins, roles and a shared database need a backend (for example the Laravel version).
