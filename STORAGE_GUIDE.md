# Storage Guide for Team Tournament App

## Current Implementation: localStorage

The app now uses **localStorage** to persist data in your browser. This means:

✅ **What works:**
- Data persists when you refresh the page
- Data persists when you close and reopen the browser
- No internet connection required
- Fast and simple

⚠️ **Limitations:**
- Data is **browser-specific** (Chrome data won't appear in Firefox)
- Data is **device-specific** (desktop data won't appear on mobile)
- Limited storage space (~5-10MB)
- Data can be cleared if user clears browser cache

## How It Works

1. **Automatic Saving**: Players, teams, and tournament state are automatically saved as you use the app
2. **Automatic Loading**: When you open the app, it loads your previous data
3. **Saved Lists**: You can save multiple named player lists for easy reuse

## Database Options for Cross-Browser/Cross-Device Persistence

If you want data to sync across different browsers and devices, you'll need a backend database. Here are popular options:

### 1. **Firebase (Google)**
- Free tier available
- Real-time database
- Easy to integrate with React
- Setup: ~30 minutes

### 2. **Supabase**
- Open-source Firebase alternative
- PostgreSQL database
- Free tier available
- Great for React apps

### 3. **MongoDB Atlas**
- Free tier available
- NoSQL database
- Good for flexible data structures

### 4. **Backend + Database (Custom)**
- Node.js/Express + PostgreSQL/MySQL
- Full control
- Requires server hosting

## Current Features

- ✅ Auto-save players list
- ✅ Auto-save teams
- ✅ Auto-save tournament state
- ✅ Save multiple named player lists
- ✅ Load saved player lists
- ✅ Delete saved lists

## Usage Tips

1. **Save Lists**: Click "Save List" to save your current players with a custom name
2. **Load Lists**: Click "Load" on any saved list to use those players
3. **Delete Lists**: Click "Delete" to remove a saved list
4. **Auto-save**: Your current session automatically saves, so you can refresh without losing data

## Need Cross-Browser Sync?

If you need data to sync across browsers/devices, I can help you integrate:
- Firebase Firestore
- Supabase
- Or another database solution

Just let me know which option you prefer!

