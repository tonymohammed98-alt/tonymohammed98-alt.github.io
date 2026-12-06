# MT Bokra demo-site generator (by Mohamed Tony)
- `shops.py`: one dict per shop (slug, theme, Arabic/English name, phone, Google Maps place id, photo ids, menu, strip, extras, hook line for the WhatsApp message).
- `template.html`: the shared page design (RTL Arabic, animations, WhatsApp buttons, "any change on request" section).
- `build.py`: `python3 _generator/build.py` writes `<slug>/index.html` for every shop in `shops.py`.
Replace `SHOPS` with the new batch before building; existing folders are left alone unless the slug repeats.
