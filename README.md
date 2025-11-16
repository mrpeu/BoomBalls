# BoomBalls

A WebGL ball animation using Three.js

## Quick Start

### Option 1: Open the Built Version (Recommended)
Simply open `dist/index.html` in your browser. This version has all dependencies bundled and works without a web server.

```bash
# Build the project first
npm run build

# Then open dist/index.html in your browser
```

### Option 2: Development Server
For development with hot-reload:

```bash
npm install
npm run dev
```

Then open the URL shown in the terminal (usually http://localhost:5173)

## Why Can't I Open index.html Directly?

The source `index.html` uses ES6 modules which require a web server due to CORS restrictions. You have two options:

1. **Use the built version** in the `dist/` folder (works anywhere)
2. **Run the dev server** with `npm run dev` for development

## Scripts

- `npm run dev` - Start development server with hot reload
- `npm run build` - Build for production (output in `dist/`)
- `npm run preview` - Preview production build locally

## Project Structure

```
BoomBalls/
├── dist/              # Built files (open dist/index.html directly!)
├── js/
│   └── main.js       # Main application code
├── public/
│   └── brushedmetal.png  # Texture asset
├── index.html        # Source HTML (requires dev server)
└── package.json      # Dependencies
```

## Technologies

- **Three.js v0.170.0** - WebGL 3D library
- **Vite v6.1.7** - Build tool and dev server
