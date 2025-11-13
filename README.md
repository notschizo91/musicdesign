# Cyberpunk Music Visualizer

A trippy, cyberpunk-themed music visualizer built for phonk and techno tracks. Features reactive 3D graphics, particle effects, and real-time audio analysis.

![Cyberpunk Theme](https://img.shields.io/badge/theme-cyberpunk-ff00ff?style=for-the-badge)
![Tech Stack](https://img.shields.io/badge/React-18.3-61dafb?style=for-the-badge&logo=react)
![Three.js](https://img.shields.io/badge/Three.js-0.160-black?style=for-the-badge&logo=three.js)

## Features

- **Dual Mode Support** - Local audio (reactive) or YouTube playlists (algorithmic)
- **Real-time Audio Analysis** - Utilizes Web Audio API for precise frequency analysis (local mode)
- **YouTube Integration** - Play entire YouTube playlists with playlist navigation
- **3D Particle System** - Dynamic particle tunnel that reacts to bass frequencies
- **Reactive Glow Spheres** - Color-shifting orbs that pulse with high frequencies
- **Tunnel Effects** - Rotating torus that responds to mid-range frequencies
- **Cyberpunk Aesthetics** - Neon colors, glitch effects, and scanlines
- **Frequency Bands** - Separated bass, mid, and high visualization (local mode)
- **Playlist Navigation** - Previous/Next controls for YouTube playlists

## Tech Stack

- **React 18** - UI framework
- **TypeScript** - Type safety
- **Three.js** - 3D graphics engine
- **Vite** - Build tool and dev server
- **Web Audio API** - Audio processing and analysis
- **YouTube IFrame API** - YouTube playlist integration

## Installation

### Prerequisites

- Node.js 18+ and npm

### Setup

1. Clone the repository:
```bash
git clone https://github.com/notschizo91/musicdesign.git
cd musicdesign
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

4. Open your browser to `http://localhost:3000`

## Usage

The visualizer supports two modes: **Local Audio** (reactive) and **YouTube** (algorithmic).

### Mode 1: Local Audio (Reactive Visualization)

1. Click the **"LOCAL AUDIO"** tab
2. Click **"UPLOAD TRACK"** to select an audio file (MP3, WAV, etc.)
3. Click **"▶ PLAY"** to start the music
4. Watch the visuals react in real-time to bass, mid, and high frequencies!

**Features:**
- Real-time audio frequency analysis
- Bass, Mid, High frequency band visualization
- Particles, tunnels, and spheres react to actual music data

### Mode 2: YouTube Playlists (Algorithmic Visualization)

1. Click the **"YOUTUBE"** tab
2. Paste a YouTube video or playlist URL (e.g., `https://www.youtube.com/watch?v=UP8x9QbTVno&list=RDUP8x9QbTVno`)
3. Click **"LOAD"** to initialize the player
4. Use **PREV**, **PLAY/PAUSE**, and **NEXT** to control playback

**Note:** YouTube mode uses algorithmic animations (browser restrictions prevent direct audio analysis of YouTube videos). The visuals still look trippy and synchronize with time-based patterns optimized for phonk/techno tracks.

### Controls

**Local Audio Mode:**
- **UPLOAD TRACK** - Load an audio file from your device
- **PLAY/PAUSE** - Control audio playback
- **Audio Levels** - Real-time frequency band display (Bass, Mid, High)

**YouTube Mode:**
- **YouTube URL Input** - Paste video or playlist URL
- **LOAD** - Initialize YouTube player
- **PREV** - Previous track in playlist
- **PLAY/PAUSE** - Control playback
- **NEXT** - Next track in playlist

## Building for Production

Build the project for production:

```bash
npm run build
```

The optimized files will be in the `dist/` directory.

Preview the production build:

```bash
npm run preview
```

## Deployment to vibe.3dsidehustle.com

### Option 1: Deploy with Netlify

1. Install Netlify CLI:
```bash
npm install -g netlify-cli
```

2. Build and deploy:
```bash
npm run build
netlify deploy --prod --dir=dist
```

3. Configure custom domain in Netlify settings to `vibe.3dsidehustle.com`

### Option 2: Deploy with Vercel

1. Install Vercel CLI:
```bash
npm install -g vercel
```

2. Deploy:
```bash
npm run build
vercel --prod
```

3. Configure custom domain in Vercel settings

### Option 3: Manual Deployment

1. Build the project:
```bash
npm run build
```

2. Upload the `dist/` directory to your web server

3. Configure your web server to serve `index.html` for all routes

4. Point `vibe.3dsidehustle.com` subdomain to your server

### Nginx Configuration Example

```nginx
server {
    listen 80;
    server_name vibe.3dsidehustle.com;

    root /var/www/musicdesign/dist;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    # Enable gzip compression
    gzip on;
    gzip_types text/css application/javascript application/json;
}
```

## Audio Visualization Details

### Frequency Bands

The visualizer separates audio into three frequency bands optimized for phonk/techno:

- **Bass (0-300Hz)** - Controls particle movement and tunnel depth
- **Mid (300-1500Hz)** - Controls tunnel rotation and pulse effects
- **High (1500Hz+)** - Controls glow sphere color shifts and scale

### Visual Effects

- **Particle Tunnel** - 5000 particles creating a vortex effect
- **Glow Spheres** - 8 spheres arranged in a circle, each responding to different frequencies
- **Rotating Torus** - Wireframe tunnel with reactive scaling
- **Camera Motion** - Subtle wobble synchronized to bass and mids
- **Color Palette** - Cyan, magenta, and electric blue (classic cyberpunk)

## Customization

### Changing Colors

Edit `src/styles/cyberpunk.css` to modify the color scheme:

```css
/* Primary colors */
--cyan: #0ff;
--magenta: #f0f;
--neon-blue: #00d9ff;
```

### Adjusting Sensitivity

Modify audio reactivity in `src/components/ThreeScene.tsx`:

```typescript
// Increase/decrease multipliers for more/less reactive visuals
particlesRef.current.rotation.z += 0.001 + bassLevel * 0.01
```

### Particle Count

Change particle density in `src/components/ThreeScene.tsx`:

```typescript
const particleCount = 5000 // Increase for more particles (impacts performance)
```

## Performance Tips

- Use modern browsers (Chrome, Firefox, Edge) for best performance
- Close other GPU-intensive applications
- Lower particle count on slower devices
- Ensure hardware acceleration is enabled in your browser

## Browser Compatibility

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

Requires WebGL and Web Audio API support.

## License

MIT License - feel free to use for personal or commercial projects

## Credits

Built with love for the phonk community.

Designed for trippy visuals and cyberpunk vibes.

---

**Live Demo:** Coming soon to `vibe.3dsidehustle.com`

**Optimized for:** Phonk, Techno, Bass-Heavy Electronic Music
