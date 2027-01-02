# How the museum's rooms are made

The two floors and the garden at `/museum` are modelled and lit in Blender, and the finished light is saved into pictures. The site only
has to show them, which is why a phone can.

| File | What it does |
| --- | --- |
| `plan.ts` | Prints the floor plan the site uses (`src/components/museum/plan.ts`) as JSON |
| `bake.py` | Builds the rooms, sets the sun and saves the light |
| `denoise.py` | Cleans the grain out of the light |
| `edges.py` | Keeps grain off the cut edges and the thin faces of the arches, for the two scripts around it |
| `encode.py` | Evens out the brightness and writes `public/museum/rooms`: shapes (`.bin`), light (`.webp`), the oak floor and the lawn |
| `run.mjs` | Runs all four |
| `pictures.ts` | Makes `public/museum/wall`, the museum's own copies of the pictures: `npm run museum:pictures` after adding or swapping one |

Run it again after changing a room's name or colour, adding or removing a work, or swapping a picture for one of a
different shape. Text, links, door plates, the two boards, the
map and pictures of the same shape need nothing: the site draws those itself.

Rooms, doors and the paths between them are in `src/components/museum/plan.ts`. The map, the walk, the boards and the
model all read that file, so a door moved there moves everywhere.

Two degrees is a dark room. Its four kinds of light are saved apart from each other, as four grey pictures in one, and
`src/components/museum/darkroom.ts` mixes and colours them. The LED strips can change colour without a rebuild.

```bash
python3 -m venv ~/museum && ~/museum/bin/pip install bpy pillow numpy   # Blender as a Python package
MUSEUM_PYTHON=~/museum/bin/python node scripts/museum/run.mjs --draft
```

Leave off `--draft` for the version you ship. `archivo.ttf` is the site's own typeface (Archivo, SIL Open Font License),
cut to the wide, heavy style the room names use.
