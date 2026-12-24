# しわよせ (Shiwayose)

A sound novel that runs in the browser. In a city where everything is recommended to you,
what happens to the people who say no?

Play: <https://noveality.web.app>

## Run it locally

No build step. Serve the folder and open it:

```bash
python3 -m http.server 8377 --bind 127.0.0.1
```

Then open <http://127.0.0.1:8377/>.

## Check the story

Walks every route and reports dead ends, unreachable endings and broken text:

```bash
node tools/check-routes.js
```

## Deploy

Firebase Hosting serves the folder as it is (see `firebase.json`):

```bash
firebase deploy --only hosting
```

## Layout

- `index.html`, `css/style.css`: the page
- `js/story.js`: the script, as data (scenes, choices, endings)
- `js/engine.js`: reading, choices, saving
- `js/scenes.js`: the backgrounds, drawn on a canvas
- `js/sound.js`: music, ambience and effects, all synthesised in the browser
