# React + Firebase Expense Tracker

A production-ready, single-user expense tracker built with React, TypeScript, and Firebase.

## Features

- **Dashboard**: Monthly summary of income, expenses, and savings with category breakdown.
- **Transactions**: Add, edit (coming soon), and delete transactions.
- **Reports**: Visual reports and CSV export.
- **Single User**: Enforced single-user access via Firebase Auth and Security Rules.
- **Offline Support**: Works offline using Firestore persistence.
- **Responsive**: Optimized for mobile, tablet, and desktop.

## Tech Stack

- **Frontend**: React, TypeScript, Vite
- **Styling**: Tailwind CSS
- **State/Data**: React Query, Context API
- **Backend**: Firebase (Auth, Firestore, Hosting)
- **Charts**: Recharts
- **Icons**: Lucide React

## Setup

1.  **Clone the repository**:
    ```bash
    git clone <repo-url>
    cd money-tracker
    ```

2.  **Install dependencies**:
    ```bash
    npm install
    ```

3.  **Firebase Configuration**:
    -   Create a Firebase project at [console.firebase.google.com](https://console.firebase.google.com).
    -   Enable **Authentication** (Email/Password or Anonymous).
    -   Enable **Firestore Database**.
    -   Copy your Firebase config keys.
    -   Create a `.env` file based on `.env.example` and fill in your keys.

    ```env
    VITE_FIREBASE_API_KEY=...
    VITE_FIREBASE_AUTH_DOMAIN=...
    VITE_FIREBASE_PROJECT_ID=...
    ...
    VITE_FIREBASE_SINGLE_USER_EMAIL=your-email@example.com
    VITE_FIREBASE_SINGLE_USER_PASSWORD=your-secure-password
    VITE_FIREBASE_SINGLE_USER_UID=optional-uid-for-strict-enforcement
    ```

4.  **Run Locally**:
    ```bash
    npm run dev
    ```

## Deployment

1.  **Install Firebase CLI**:
    ```bash
    npm install -g firebase-tools
    ```

2.  **Login to Firebase**:
    ```bash
    firebase login
    ```

3.  **Initialize Hosting**:
    ```bash
    firebase init hosting
    # Select your project
    # Public directory: dist
    # Configure as single-page app: Yes
    ```

4.  **Build and Deploy**:
    ```bash
    npm run build
    firebase deploy
    ```

    *Alternatively, push to `main` branch to trigger the GitHub Action (requires setting secrets in GitHub).*

## Seeding Data

To quickly populate the app with sample data:
1.  Log in to the app.
2.  Go to the **Dashboard**.
3.  Click the **Seed Data** button in the top right corner.
    *This will add 10 random transactions for the current month.*

## Security Rules

The app uses Firestore security rules to ensure only the authenticated owner can access the data.

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId}/{document=**} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```
