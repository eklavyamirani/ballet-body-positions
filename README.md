# Ballet body positions in 3D

Interactive explainer for the ballet positions of the body. Rigged 3D dancers build each pose in four steps: direction, leg, arms, then torso and head.

- Vaganova and Balanchine side by side, each on its own, or Cecchetti
- Female or male figure per dancer
- Views from the audience, side, behind and above; leg on the floor or in the air; right or left leg
- 8 positions in Cecchetti, 11 in Vaganova

## Run locally

The page fetches its models, so it needs a web server; opening `index.html` as a file won't work.

```bash
python3 -m http.server 8000
```

## Files

| Path | What it is |
| --- | --- |
| `index.html` | Page, pose data, stage and controls |
| `dancer.js` | Skeleton solver, costumes and materials |
| `m/` | Packed bodies and textures |
| `build_figures.py` | Rebuilds `m/` from MakeHuman data |

## Rebuild the figures

Needs Python with `numpy` and `Pillow`, a checkout of [makehuman](https://github.com/makehumancommunity/makehuman), and the unzipped [system assets pack](https://static.makehumancommunity.org/assets/assetpacks/makehuman_system_assets.html).

```bash
python3 build_figures.py path/to/makehuman/makehuman/data path/to/system_assets m
```

## Accuracy

Cecchetti and Vaganova poses follow Gail Grant's *Technical Manual and Dictionary of Classical Ballet*. Balanchine poses follow published excerpts of Suki Schorer's book. Text with a dotted underline on the page is inferred, not sourced, and joint angles are estimates. Check with a teacher before teaching from it.

## Credits

Body meshes, rig, skins, hair and eyes in `m/` derive from [MakeHuman](https://static.makehumancommunity.org/about/license.html) assets, released under CC0. Rendering uses [three.js](https://threejs.org) r128 (MIT), loaded from cdnjs.
