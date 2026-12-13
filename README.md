# CS Quiz: real-time multiplayer quiz

Plain HTML, CSS and JavaScript with Firebase Realtime Database. No frameworks, no build step.

Files: `index.html`, `style.css`, `script.js`, `questions.js` (100 questions), `firebase-config.js`, `database.rules.json`.

## 1. Set up Firebase (about 5 minutes)

1. Go to https://console.firebase.google.com and click **Add project**.
2. **Build > Authentication > Get started > Sign-in method**: enable **Anonymous**.
3. **Build > Realtime Database > Create database**: pick a region, start in **locked mode**.
4. Open the database **Rules** tab, paste the contents of `database.rules.json`, click **Publish**.
5. **Project settings (gear) > Your apps > Web (</>)**: register an app and copy the `firebaseConfig` values into `firebase-config.js`. Make sure `databaseURL` is included.

## 2. Test locally

Open a terminal in this folder and run `python3 -m http.server 8000`, then open http://localhost:8000
(`localhost` is already an authorized domain in Firebase Authentication).

## 3. Deploy so other devices can join

**Firebase Hosting (recommended):**

    npm install -g firebase-tools
    firebase login
    firebase init hosting     # public directory: .   single-page app: No   overwrite index.html: No
    firebase deploy

Before deploying, add `"ignore": ["firebase.json", "**/.*", "README.md", "database.rules.json"]` to the `hosting` section of `firebase.json`.
Your site will be at `https://YOUR_PROJECT_ID.web.app`, which is already an authorized domain.

**Netlify, GitHub Pages or any static host** also work. Add the final domain under **Authentication > Settings > Authorized domains**.

## 4. How a quiz runs

1. Judge: **Create new quiz**, choose subjects, number of questions, order and timer, then **Create session**. Share the 5-character code.
2. Contestants: **Join quiz** with name + code (before the quiz starts). Audience: **Watch quiz** with the code.
3. Judge: **Start quiz**. Each question closes automatically when its timer ends, shows the correct answer and explanation, and updates scores.
4. Judge: **Next question** until **Show final results**.

## 5. How it is secured

- Everyone signs in anonymously. The judge is the account whose uid is stored in `meta/judgeUid`; only that uid can write `state`, `deck` and `scores`, so contestants cannot pretend to be judges.
- A contestant can only write their own answer, once per question (no overwrite), only while the question is open and before the deadline. The server clock (`now` in the rules) decides.
- `answers` can be read only by the judge and by the contestant who owns them. The public `answered` flags show who answered, never what they chose.
- Correct answers sit in `deck` (judge-only) and are revealed in `state` only after the question closes.
- Refreshing is safe: the anonymous uid and session code are kept in the browser, so contestants and the judge return to where they were.

## 6. Test checklist (use 3+ devices or browser profiles)

1. Judge creates a session. 2. Three contestants join (use different browsers/devices, since each profile has its own anonymous account). 3. Audience joins. 4. Judge starts. 5. Everyone sees the same question and countdown. 6. Contestants submit independently. 7. Judge sees "Answered/Waiting" live. 8. Audience sees progress and rankings after each question. 9. Scores match the number of correct answers. 10. After the last question the final leaderboard appears for everyone. Also refresh a contestant mid-question: the locked answer must still be shown.

## 7. Known limits

- The judge's browser tab must stay open: it closes questions and calculates scores.
- `questions.js` holds the correct answers. It is only loaded by the judge's page, but it is still a public file on your site. For a high-stakes event, move the question bank into a Cloud Function or private database.
- Contestants can only join while the quiz is in the waiting stage.
- If someone clears their browser data, they get a new anonymous account and cannot resume their old contestant slot.
