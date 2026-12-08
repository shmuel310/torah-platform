# Torah Studio · 妥拉研讀平台 (Integrated Platform)

Unified zero-backend static web platform integrating `shmuel310/torah-commentary` (54 Parashot, 5,849 verses, 77,015 hover-parsed Masoretic Hebrew words) and `shmuel310/torah-explorer` (613 Mitzvot, 146 narratives, 8 interactive macro visualizations, bilingual `zh-Hant`/`en` UI, and CUV Traditional Chinese Torah corpus).

## Quick Start (Local)
Because the platform lazy-loads per-Parashah JSON shards (`data/commentary/01.json`–`54.json`) via `fetch()`, serve it with any static HTTP server:

```bash
python3 -m http.server 8000
# Open http://localhost:8000
```

## Deploy to GitHub Pages
Push the contents of this directory to a GitHub repository and enable **Settings → Pages → Deploy from branch (`main` / root)**. No build step or backend server is required.

## Key Features
- **Dual-Mode Study Workspace**: Switch between **Explorer Mode** (8 macro views: 613 Mitzvot Timeline, Narratives, Matrix, Biblical Atlas, Radial, Maimonides Categories, 54-Week Reading Plan, Statistics) and **Commentary Mode** (54-Parashah archival interlinear reader with Apple-Dock Parashah Rail).
- **Slide-Over Verse-Exegesis Drawer**: Open any Mitzvah, Narrative, or Verse to inspect Masoretic Hebrew (with 5-category grammar highlighting and hover tooltips), Revised JPS, CUV Traditional Chinese parallel, theological exposition, and marginalia—then jump straight to the full Parashah.
- **Global Search (`⌘K` / `/`)**: Instant client-side search across all 54 Parashot (EN/ZH/HE), 613 Mitzvot, 146 Narratives, and direct verse jumps (e.g., `Exo 20:2`, `Deu 6:4`, `出 20:2`).
- **Unified Reading Progress**: Checking off a Parashah in either Commentary Mode or Explorer's 54-Week Reading Plan syncs to the same `localStorage` key (`torah_parashot_completed`).
