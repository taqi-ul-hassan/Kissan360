# Video learning center

The learning center reads `frontend/public/media/library.json`. It starts empty because no licensed tutorial videos were supplied. An administrator preparing a deployment can add locally hosted, properly licensed media and list them in this file before rebuilding the frontend.

Each entry has a unique `id`, `title`, `category`, `description`, `source` and a `src` under `/media/`. Optional `thumbnail` and subtitle track `src` values must also be under `/media/`. A track contains `language`, `label` and `src`. Supported category names are listed in `frontend/src/components/VideoLibrary.jsx`.

The library records recently played IDs only in the current browser. Do not put private crop reports or private uploads in the public media directory. Check that each source permits hosting, attribution and classroom use before publishing. Large media should be stored outside Git or with an approved asset hosting system.
