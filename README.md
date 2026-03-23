# To-Do List Web App

A simple to-do list web app built with HTML, CSS, JavaScript, Firebase Authentication, and Cloud Firestore.

## Features

- Google sign-in with Firebase Authentication
- Add tasks
- Mark tasks as completed
- Delete tasks
- Store tasks in Cloud Firestore
- Show only the signed-in user's tasks
- Clean responsive UI

## Tech Stack

- HTML
- CSS
- JavaScript
- Firebase Authentication
- Cloud Firestore
- Firebase Analytics

## Project Structure

```text
to-do-app/
|-- index.html
|-- style.css
|-- app.js
|-- firebase.js
|-- firebase-config.example.json
|-- firebase-config.local.json
|-- .gitignore
`-- README.md
```

## Run Locally

1. Clone or download the project.
2. Open the project folder.
3. Copy `firebase-config.example.json` to `firebase-config.local.json`.
4. Paste your own Firebase web app config into `firebase-config.local.json`.
5. Start a local server:

```powershell
npx serve
```

6. Open the localhost URL shown in the terminal.

No build step is needed.

## Firebase Setup

### Enable Google Sign-In

1. Open Firebase Console
2. Go to `Authentication`
3. Open `Sign-in method`
4. Enable `Google`
5. Save

### Create Firestore Database

1. Open `Firestore Database`
2. Create the database
3. Choose a region
4. Start in test mode for learning, or add secure rules

### Firestore Rules

Use these rules so each signed-in user can access only their own tasks:

```js
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /tasks/{taskId} {
      allow create: if request.auth != null
        && request.resource.data.userId == request.auth.uid;

      allow read, update, delete: if request.auth != null
        && resource.data.userId == request.auth.uid;
    }
  }
}
```

## Keep Secrets Out Of GitHub

- `firebase-config.local.json` is ignored by Git
- Your personal Firebase project values stay on your machine
- Only `firebase-config.example.json` should be pushed

## Quick Start

```powershell
Copy-Item firebase-config.example.json firebase-config.local.json
npx serve
```

Then add your Firebase config to `firebase-config.local.json`, open the localhost URL, and sign in with Google.
