// Paste your own Firebase web app config here (Firebase console > Project settings > Your apps).
const firebaseConfig = {
  apiKey: "AIzaSyDstMcBmphRb6MVrtzE6DlV_Hhq7jouqUA",
  authDomain: "quiz-app-ea133.firebaseapp.com",
  databaseURL: "https://quiz-app-ea133-default-rtdb.firebaseio.com",
  projectId: "quiz-app-ea133",
  appId: "1:263707303645:web:b6f09dd51867db550ec534"
};

firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
const db = firebase.database();
