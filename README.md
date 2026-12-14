# NTA HUD ID lookup

Public property facts from HUD/USDA open data, split into 256 small JSON files, used by the NTA checklist form to fill in property details when a visitor types a Property HUD ID.

- `data/xx.json`: `{ "<ID>": [name, street, city, state, zip, total units, total buildings] }`. ID is upper-cased with only letters and digits.
- Shard name: `h = (h*31 + charCode) mod 2^32` over the ID, then `h mod 256` as two hex digits.
- `hud-prefill.js`: the script added to the checklist page. It fills only empty boxes and never sends anything anywhere.
- `build_shards.py <4-properties.csv> data`: rebuilds the files from the yearly master list.

No contact information is stored here.
