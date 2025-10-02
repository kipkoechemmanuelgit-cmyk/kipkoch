Skymax Final Package (Firebase + Cloudinary)

Included:
- index.html (app with login, chat, image upload)
- style.css (chat UI with bubbles and avatars)
- app-firebase.js (auth, firestore, Cloudinary unsigned upload integration)
- firebase-config.js (pre-filled with your Firebase config)
- manifest.json, sw.js
- assets/

Cloudinary:
- Cloud name: dhaokoikh
- Upload preset: unsigned_preset (unsigned upload preset required)

Firebase required steps:
1. In Firebase Console > Authentication > Sign-in method: enable Email/Password and Google.
2. In Firebase Console > Firestore: create the database (start in test mode for development).
3. (No Firebase Storage required; Cloudinary is used for images)

Deploy:
1. Upload all files to your GitHub repo root.
2. Enable GitHub Pages (Settings > Pages) using main branch root.
3. Visit your site and test signup/login, send messages and images.
