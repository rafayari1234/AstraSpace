# ASTRA Space

Explore the solar system in 3D, follow the Sun through the Milky Way, and experiment with gravity and light. Built with HTML, CSS and vanilla JavaScript using the Canvas API.

## Run locally

Open `index.html` in a modern browser. Keep all files together. The simulation, music, tour, and quiz work offline. Only the external reference links need internet access.

## Controls

- Select **Explore** and drag to rotate the system or a planet. Scroll or pinch to zoom.
- Choose **Play tour** for English or Roman Urdu captions. Use the speaker button to mute the soundtrack.
- Open **Lab** to change the orbit radius or measure light travel time.

## Project files

| File | Purpose |
| --- | --- |
| `index.html` | Page structure and navigation |
| `styles.css` | Layout, responsive controls, and animations |
| `solar-system.js` | Orbital model, 3D projection, input, comparison, and quiz |
| `planet-textures.js` | Embedded image maps for offline use |
| `interactive-lessons.js` | Planet profiles, galaxy views, and physics experiments |
| `guided-tour.js` | Tour scenes, captions, audio controls, and navigation |
| `orbit-theme.mp3` | Original instrumental soundtrack |

## Model and credits

The explorer uses illustrative sizes, speeds, and distances. It does not show current planetary positions. The comparison view uses a common scale for planet diameters.

Data references include [NASA Science](https://science.nasa.gov/solar-system/) and the [Planetary Fact Sheet](https://nssdc.gsfc.nasa.gov/planetary/factsheet/).

Planet, Moon, Sun, cloud, night and star maps by [Solar System Scope](https://www.solarsystemscope.com/textures/), licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Some maps were obtained via [GemB1123](https://github.com/GemB1123/gemb-planet-textures). Maps were resized, compressed, embedded, and shaded for the simulation.
