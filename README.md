![logo](/src/assets/images/logo/logo.svg)

A small social app: accounts, friends, posts with images, comments and live chat.

## Run it

Needs Node 22.13 or newer. Use two terminals.

```bash
# 1. API and sockets, on http://localhost:5000
cd server
npm install
npm run dev

# 2. React app, on http://localhost:5173 (from the project root)
npm install
npm run dev
```

Sign up twice (the second time in a private window), add one account as a
friend from "People you may know", then chat.

`npm test` inside `server/` checks logins, permissions and chat.

## Deploy

- Frontend: set `VITE_API_URL` to the server's address before building.
- Server: set `NODE_ENV=production`, `JWT_SECRET` (a long random string),
  `CLIENT_ORIGIN` (the frontend's address) and `PUBLIC_URL` (the server's own
  address).
- Data lives in `server/data` (SQLite and uploads). Point `DATA_DIR` at a
  persistent disk, or it is lost on redeploy.

## Not built yet

Saving settings, cover image upload, the About sub-pages, photos,
notifications, friend request approval and unfriending.

# Contact

For any inquiries or feedback, feel free to contact me at (mailto: benabolade@gmail.com)

## Contributing

If you are interested in contributing! Please note that this project is not complete but actively maintained. However, feel free to fork the repository and modify it to suit your needs. Pull requests are welcome for any improvements or bug fixes.
