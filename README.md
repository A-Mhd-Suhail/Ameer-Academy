# Ameer's Academy website

To change the academy's name, edit `ACADEMY` at the top of `public/app.js`.

## Run it on a computer
1. Install Node.js 18 or newer from https://nodejs.org
2. Open a terminal in this folder and run `node server.js`
3. Open http://localhost:3000

## Admin portal
The link is at the bottom of every page. The password is `123`.
Before the website goes public, start it with a stronger one: `ADMIN_PASSWORD="your password" node server.js`

## Study and test questions
In a chapter, tick "Study question", "Test question" or both for each question. A test question needs options and the correct one selected.
Students get a Test button on the chapter page and see their marks. The server marks the test, so the right options are not sent to students before they submit.

## Where updates are saved
Everything the admin saves goes into `data/content.json`, with the previous copy in `data/content.json.bak`. Back up this folder.

## Put it online
Use any host that runs Node.js and keeps files between restarts (a VPS, or a service with a persistent disk).
Start command: `node server.js`. Settings: `PORT`, `ADMIN_PASSWORD`, `DATA_DIR` (point this to the persistent disk).
Run one copy of the server only, and use HTTPS. A static-only host cannot save the admin's updates.

## Files
- `public/chapters.js` has the chapter lists for both boards
- `public/starter.js` has the Class 10 starter questions, replaced by whatever the admin saves
- `server.js` serves the pages, checks the password and saves updates
