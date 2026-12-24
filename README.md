# しわよせ (Shiwayose)

A sound novel that runs in the browser, in Japanese and English. In a city where everything
is recommended to you, what happens to the people who say no?

Play: <https://noveality.web.app>

## Run it locally

No build step. Serve the folder and open it:

```bash
python3 -m http.server 8377 --bind 127.0.0.1
```

Then open <http://127.0.0.1:8377/>.

## Check the story

Walks every route and reports dead ends, unreachable endings and broken text. It also
checks that the English text has the same shape as the Japanese in every scene (same lines,
same commands, same choices), and that every list on the end screen finishes on something
that happened to the main character:

```bash
node tools/check-routes.js
```

Add `--chains` to print every end-screen list that can occur, in both languages.

## Deploy

Firebase Hosting serves the folder as it is (see `firebase.json`):

```bash
firebase deploy --only hosting
```

## Layout

- `index.html`, `css/style.css`: the page
- `js/story.js`: the script, as data (scenes, choices, endings), in Japanese. What each choice does lives here
- `js/story.en.js`: the English text only, scene for scene and line for line
- `js/ui.js`: the words of the interface in both languages
- `js/engine.js`: reading, choices, saving
- `js/scenes.js`: the backgrounds, drawn on a canvas
- `js/sound.js`: music, ambience and effects, all synthesised in the browser

## License

The source code is under the MIT License (see `LICENSE`). The story text and the names "しわよせ" and "Shiwayose" are
not: they stay with the author and need permission to reuse (see `ASSETS-LICENSE.md`).
