# How the museum's rooms are made

The rooms at `/museum` are modelled and lit in Blender, and the finished light is saved into pictures. The site only
has to show them, which is why a phone can.

| File | What it does |
| --- | --- |
| `plan.ts` | Prints the floor plan the site uses (`src/components/museum/plan.ts`) as JSON |
| `bake.py` | Builds the rooms, sets the sun and saves the light |
| `denoise.py` | Cleans the grain out of the light |
| `encode.py` | Writes `public/museum/rooms`: shapes (`.bin`), light (`.webp`), the oak floor and the lawn |
| `run.mjs` | Runs all four |

Run it again after changing a room's name or colour, adding or removing a work, or swapping a picture for one of a
different shape. Text, links and pictures of the same shape need nothing.

```bash
python3 -m venv ~/museum && ~/museum/bin/pip install bpy pillow numpy   # Blender as a Python package
MUSEUM_PYTHON=~/museum/bin/python node scripts/museum/run.mjs --draft
```

Leave off `--draft` for the version you ship. `archivo.ttf` is the site's own typeface (Archivo, SIL Open Font License),
cut to the wide, heavy style the room names use.
