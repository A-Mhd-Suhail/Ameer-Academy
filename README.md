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
On a computer, everything the admin saves goes into `data/content.json`, with the previous copy in `data/content.json.bak`. Back up this folder.

## Put it online with Vercel
Vercel publishes every push to `main`. The pages work straight away. The admin portal needs two things, set once in the Vercel project:
1. **Password:** Settings, then Environment Variables. Add `ADMIN_PASSWORD` for Production. Admin sign-in stays closed online until this is set, and `123` is never used there by default.
2. **Storage:** Storage, then Create Database, then Blob. Choose **Private** access and connect it to this project. Saved content goes into `content.json` in that store.

Then open Deployments and redeploy the latest one, because new settings only reach new deployments.
Students see a saved change within about a minute. The online site and the site on your computer keep separate content.

Any other host that runs Node.js and keeps files also works: run one copy of `node server.js` over HTTPS, with `PORT`, `ADMIN_PASSWORD` and `DATA_DIR` set.

## Files
- `public/chapters.js` has the chapter lists for both boards
- `public/starter.js` has the Class 10 starter questions, replaced by whatever the admin saves
- `server.js` serves the pages, checks the password and saves updates
- `storage.js` keeps saved content: the `data` folder on a computer, Vercel Blob online
- `api/index.js` and `vercel.json` run the same server code on Vercel
- `test/` checks both ways of running: `npm install`, then `npm test`
