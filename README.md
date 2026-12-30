# Ameer's Academy website

To change the academy's name, edit `ACADEMY` at the top of `public/app.js`.

## Run it on a computer
1. Install Node.js 18 or newer from https://nodejs.org
2. Open a terminal in this folder and run `node server.js`
3. Open http://localhost:3000

## Admin portal
The link is at the bottom of every page. The password is `123`.
To use another one on your computer: `ADMIN_PASSWORD="your password" node server.js`

## Study and test questions
In a chapter, tick "Study question", "Test question" or both for each question. A test question needs options and the correct one selected.
Students get a Test button on the chapter page and see their marks. The server marks the test, so the right options are not sent to students before they submit.

## Where updates are saved
Online, everything the admin saves goes into the Firebase Realtime Database. On a computer without the Firebase settings, it goes into `data/content.json`, with the previous copy in `data/content.json.bak`.

## Set up Firebase (once)
1. In the Firebase console, create a project on the free Spark plan.
2. Build, then Realtime Database, then Create Database. Start in **locked mode**, so the public cannot read or write it. The website's server still can.
3. Project settings, then Service accounts, then Generate new private key. This file is a secret: never put it in this folder or on GitHub.

## Put it online with Vercel
Vercel publishes every push to `main`. The pages work straight away. The admin portal needs two things, set once in the Vercel project:
1. **Password:** Settings, then Environment Variables. Add `ADMIN_PASSWORD` for Production. Admin sign-in stays closed online until this is set, and `123` is never used there by default.
2. **Storage:** add `FIREBASE_SERVICE_ACCOUNT` (the whole contents of the key file) and `FIREBASE_DATABASE_URL` (the address at the top of the Realtime Database page).

Then open Deployments and redeploy the latest one, because new settings only reach new deployments.
Students see a saved change within about a minute.

To use the same saved content on your computer, put both settings in a file named `.env` (the key on one line, inside single quotes) and run `node --env-file=.env server.js`. Git ignores that file.

Any other host that runs Node.js and keeps files also works: run one copy of `node server.js` over HTTPS, with `PORT`, `ADMIN_PASSWORD` and `DATA_DIR` set.

## Files
- `public/chapters.js` has the chapter lists for both boards
- `public/starter.js` has the Class 10 starter questions, replaced by whatever the admin saves
- `server.js` serves the pages, checks the password and saves updates
- `storage.js` keeps saved content: the Firebase, or the `data` folder on a computer
- `api/index.js` and `vercel.json` run the same server code on Vercel
- `test/` checks both ways of running: run `npm test`
