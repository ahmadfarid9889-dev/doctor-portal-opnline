# Doctor Portal Online

A full-stack doctor portal built with static front-end files and a Node.js + Express back-end using SQLite for persistence.

## Run locally

1. Open terminal in the project folder:

```bash
cd /Users/muhammadahmad/doctor-portal
```

2. Install dependencies:

```bash
npm install
```

3. Start the server:

```bash
npm start
```

4. Open the app in a browser:

```text
http://localhost:3000
```

## Features

- Patient folder with visit history
- Prescription management
- Dose plan storage
- Lab test suggestions
- Follow-up scheduling
- Data persisted in SQLite when running locally with Node

## Netlify deployment

This app can also be published as a static Netlify site using browser localStorage.

1. Create a GitHub repository and push this project to it.
2. In Netlify, create a new site and connect the GitHub repo.
3. Set the publish directory to `.` and no build command is required.
4. Deploy the site.

If you want the full backend version, keep `server.js` for local use or deploy the backend separately on a Node host.

## Run as a desktop application (Electron)

This repository can be run as a native desktop app using Electron.

1. Install dev dependencies:

```bash
cd /Users/muhammadahmad/doctor-portal
npm install --save-dev electron electron-packager
```

2. Run the app in a desktop window:

```bash
npm run electron
```

3. Package for macOS (Apple Silicon):

```bash
npm run package:darwin
```

The packaged app appears in the `dist` folder.

If you prefer a mobile native wrapper (Android/iOS), use Capacitor and I can scaffold that as well.

