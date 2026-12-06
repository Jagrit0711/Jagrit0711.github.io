# 📸 Drop your fun photos here

The site looks for these exact filenames — just drop the files in, refresh, done.
Until a file exists, that tile shows a dashed editor-style placeholder (and the
main portrait falls back to your GitHub avatar).

| File to add              | Photo                                     | Where it shows          |
|--------------------------|-------------------------------------------|-------------------------|
| `01-phone-hat.jpg`       | Landline phone on your head, green hoodie | About card + gallery #1 |
| `02-road-roller.jpg`     | Sitting at the road-roller wheel          | Gallery #3              |
| `03-park-cart.jpg`       | Tricycle cart in the park with your friend| Gallery #6              |
| `04-fire-truck.jpg`      | Hanging off the UPES fire truck ladder    | Gallery #4              |
| `05-electric-bus.jpg`    | Driver's seat of the electric bus (night) | Gallery #5              |
| `06-jcb-night.jpg`       | Posing in front of the JCB at night       | Gallery #2              |
| `workshop-teaching.jpg`  | Teaching kids at a Zuup workshop (added)  | About portrait          |
| `github-dp.jpg`          | Guitar, GitHub profile photo (added)     | Gallery #7              |

Tips:
- JPG/PNG rotation: phones sometimes save rotated EXIF — browsers respect that, fine.
- Big files? Fine as-is, but ~<500KB each keeps the site snappy. Any resizer works.
- Want a different crop/order? Edit the `figcaption` lines in `../index.html` (search `photos/`).
