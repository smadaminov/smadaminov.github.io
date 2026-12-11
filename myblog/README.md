# Little {{ Nerd }} Adventure

A React website for GitHub Pages. React DOM renders each page to HTML at build time. The pages work with JavaScript disabled.

Use Node 20.20 or newer. From this directory, run `npm ci` and `npm start` for a local preview that rebuilds on edits. Run `npm run build` to generate the site in `public/`, or `npm run serve` to preview an existing build.

Blog posts live under `content/blog/<slug>/index.md`, alongside their images. Books, research, and math club entries use MDX with YAML front matter under their respective content directories. Edit the layout in `src/Site.jsx` and the colors, typography, and spacing in `src/style.css`.

The build includes locally hosted fonts, RSS, article permalinks, and a custom 404. The deploy script publishes the generated directory to the gh-pages branch.
