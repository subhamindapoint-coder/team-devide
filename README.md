# Team Tournament App

A beautiful React.js application that allows you to:
- Add player names
- Automatically divide players into two balanced teams
- Run a tournament campaign with match results

## Features

- ✨ Modern and beautiful UI with gradient designs
- 👥 Easy player management (add/remove players)
- ⚖️ Automatic team division (randomized)
- 🏆 Tournament bracket system
- 📊 Match result tracking
- 🎨 Responsive design for all devices

## Getting Started

### Prerequisites

- Node.js (v14 or higher)
- npm or yarn

### Installation

1. Install dependencies:
```bash
npm install
```

2. Start the development server:
```bash
npm run dev
```

3. Open your browser and navigate to `http://localhost:5173`

### Build for Production

```bash
npm run build
```

The built files will be in the `dist` directory.

## How to Use

1. **Add Players**: Enter player names one by one and click "Add Player" or press Enter
2. **Divide Teams**: Click "Divide into Teams" to automatically split players into two teams
3. **Start Tournament**: Click "Start Tournament Campaign" to begin the tournament
4. **Record Results**: Select the winning team for each match and confirm the result
5. **Complete**: Once all matches are completed, celebrate your tournament winner!

## Technologies Used

- React 18
- Vite (build tool)
- CSS3 (with modern features like gradients and animations)

## Deployment

### Deploy to Vercel

This project is configured for easy deployment on Vercel:

1. **Push to GitHub**: 
   ```bash
   git add .
   git commit -m "Initial commit"
   git push origin main
   ```

2. **Connect to Vercel**:
   - Go to [vercel.com](https://vercel.com)
   - Sign in with your GitHub account
   - Click "New Project"
   - Import your GitHub repository
   - Vercel will auto-detect Vite settings
   - Click "Deploy"

3. **That's it!** Your app will be live in seconds.

The `vercel.json` file is already configured with the correct build settings for Vite.

## License

MIT

