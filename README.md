# CrackleHacks 2026

CrackleHacks is Hyperlattice’s online hackathon for high school students, running December 20–30, 2026. This year’s challenge is to build an original project inspired by plants.

[Visit the website](https://hyperlattice.github.io/cracklehacks/) · [Register and read the event rules on Devpost](https://cracklehacks.devpost.com/)

## Run locally

The site uses HTML, CSS, and JavaScript with no build step. The snowflake layer loads Three.js from jsDelivr and the 2D snow works without it. Run this command from the repository root and open [localhost:8000](http://localhost:8000/).

```sh
python3 -m http.server 8000
```

## Project files

- [`index.html`](index.html) contains the event details, schedule, and FAQ.
- [`styles.css`](styles.css) defines the layout, typography, and color palette.
- [`app.js`](app.js) runs the countdown, 2D snow, and mobile navigation.
- [`snow-three.js`](snow-three.js) renders the drifting snowflakes with Three.js.
- [`assets/cracklehacks-2026.ics`](assets/cracklehacks-2026.ics) is the calendar download.

GitHub Pages serves the static site from the root of `main`.

## Contributing

Follow [Hyperlattice’s commit-message format](https://github.com/hyperlattice/.github/blob/main/COMMIT.md).

## License

This project is licensed under the [MIT License](LICENSE).
