# FriendWrap Viewer & Studio

FriendWrap is a browser-based year-in-review creator and viewer. Create, edit, import, and play Friendship or Love Wrapped JSON files. Your Wrapped data stays in your browser and is not uploaded.

## Features

- **Viewer:** Open a compatible JSON file, play the animated slides, and download or share the finished Wrapped.
- **Friendship and Love modes:** Switch the home page theme, open a local Wrapped, or try the included demos.
- **Studio:** Create or edit Viewer-compatible JSON, customize slide content and themes, reorder slides, preview, and export.
- **Memory slides:** Choose from four embedded illustrations (heart, smiling face, camera, or picture frame). Existing embedded images remain unless replaced.
- **Local processing:** Imported files and photographs are handled in the browser. Exported JSON is not encrypted.

## Routes

| Route        | Page                                                       |
| ------------ | ---------------------------------------------------------- |
| `/`          | Viewer home page and Friendship/Love mode switch           |
| `/import`    | Open a Friendship Wrapped JSON file                        |
| `/love`      | Open a Love Wrapped JSON file                              |
| `/viewer`    | Play the Friendship demo or most recently imported Wrapped |
| `/love-demo` | Play the Love demo                                         |
| `/studio`    | Create or edit a Wrapped                                   |
| `/complete`  | Download or share a finished Wrapped                       |

## Run locally

Requires Node.js 20.19 or newer, or 22.12 or newer.

```powershell
npm ci
npm run dev
```

Open the local URL printed by Vite.

## Tests and build

```powershell
npm test
npm run build
npm run preview
```

## JSON format

FriendWrap uses version 1 of the JSON format. See [docs/JSON-SCHEMA.md](docs/JSON-SCHEMA.md) and the examples in `src/data/`.

## Deployment

The app uses `HashRouter` and a relative Vite base path. The included GitHub Actions workflow builds and deploys the `dist` directory to GitHub Pages when changes are pushed to `main`.

Do not commit private Wrapped JSON files, photographs, or local environment secrets.
