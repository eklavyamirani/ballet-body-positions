# Ballet movement library

A 3D reference for ballet movements. A rigged dancer performs each movement step by step; replay it, slow it down, scrub it, mirror it, or look from the side, behind or above.

Live: https://github.ekkylab.uk/ballet-body-positions/

- **Barre basics**: demi-plié, grand plié, relevé, tendu, dégagé, fondu, rond de jambe à terre, frappé, passé, développé, grand battement. Leg work goes front, side or back
- **Body positions**: 11, on the floor or with the leg in the air
- **Arabesques**: first to fifth, pliée, penchée
- **Pirouettes en dehors**: from fourth, fifth and second; sur le cou-de-pied, à la seconde, en attitude, en arabesque
- **Pirouettes en dedans**: from fourth and fifth, en attitude, en arabesque
- **Traveling turns**: piqué, step-over (lame duck), chaînés, soutenu, détourné. Soutenu enters with a rond de jambe (Grant's French School); the Vaganova version draws straight in (Russian School). Its arms can go overhead or stay in front. Détourné starts from fifth with no leg opening first, as a full turn or as two half turns (demi-détourné). All five turn to the right by default; "Other side" flips them. The dancer moves over the floor; a dashed arrow shows the path while the weight transfers, an upright arrow shows when the turn is in place. Balanchine spots the audience, the other version spots the corner ahead
- **Spotting**: its own drill, and its own steps in every turn that spots. A target shows when the eyes are on the spot, a chart plots head against body, and turns can be single, double or triple
- **Linking steps**: tombé (front, side, back), pas de bourrée (under, over), the two combined as tombé pas de bourrée (to fourth or to fifth), glissade (side with or without changing feet, forward), chassé (forward, side, glide only). In a sequence they start and end in plié, so they run on into the next movement
- **Sequences**: "Add to sequence" collects movements, each with its own turns, side and version, and plays them in order. Reorder or remove them in the strip above the stage. Saved in the browser; the address holds the sequence while it plays, so the link can be shared. The moves between are generated; add linking steps for real transitions

**Exercises** are on their own page, `exercises.html`: strength and foot work on the same figure, with each cue shown on the body at the moment it applies, a common-mistake version, and the evidence for and against. Banded standing knee raise (psoas), Bulgarian split squat, passé relevé hold, band point and doming. The last two use a bare foot whose arch, ankle and toes move separately.

Balanchine style by default. Where the schools differ, "How other schools do it" lists the differences and can put Vaganova or Cecchetti on stage, alone or side by side.

## Run locally

The page fetches its models, so it needs a web server; opening `index.html` as a file won't work.

```bash
python3 -m http.server 8000
```

## Files

| Path | What it is |
| --- | --- |
| `moves.js` | The library: text and keyframes for every movement |
| `motion.js` | Turns keyframes into poses: weight, plié, relevé, spotting |
| `dancer.js` | Skeleton solver, arm shapes, costumes and materials |
| `app.js` | Page state, controls and 3D stage |
| `index.html` | Markup, notes and sources |
| `exercises.html` | Exercises page: markup |
| `exercises.js` | The exercises: text, cues, keyframes, evidence and references |
| `trainer.js` | Exercises page state, poses, looped band, bench and cue labels |
| `foot.js` | Bare foot with a moving arch and toes, and the flat band |
| `stage.js`, `style.css` | Renderer, lights and styles, shared by both pages |
| `m/` | Packed bodies and textures |
| `build_figures.py` | Rebuilds `m/` from MakeHuman data |

## Add a movement

Append to `MOVES` in `moves.js`. Write it for the right leg working; the page mirrors it. The header comment there lists every track.

```js
MOVES.push({
  id: 'tendu-devant', fam: 'pos', n: 'Tendu devant', g: 'One-line summary.',
  t: ['Fifth', 'Extend'],          // step titles
  d: [1, 1.4],                     // seconds per step
  s: { b: {                        // b Balanchine, v Vaganova, c Cecchetti
    x: ['{w} foot front.', 'Slide the {w} foot forward.'],
    k: () => [
      { t: 0, yaw: 0, b: { w: 'f5', h: BOTH, pl: 0, ri: 0, pe: [0, 0, 0] }, ar: 'bas', al: 'bas', ch: [0, 0, 0], hd: [0, 0, 0] },
      { t: 1, b: {} },
      { t: 2, b: { w: 'F', h: ON }, ar: 'sec', al: 'sec' },
    ],
  } },
});
```

A new family is one more entry in `FAM`. For a turn, set `turn: 1` and build the body angle with `spin()` (`dir: 1` turns en dedans); the head spots by itself wherever the `sp` track is 1. For versions of one movement, such as front, side and back, set `opts`; for the barre, set `barre: 1`. For steps where the weight changes feet, give each foot its own `L`/`R` track of floor points instead of `b`; see `travel()` in `motion.js`.

## Add an exercise

Append to `EXERCISES` in `exercises.js`; the header comment lists every field. `cues` are what the page points at: a time, a body point and a few words. `pose` picks one of four rigs: `raise` (one thigh lifting), `split` (split stance), `ballet` (keyframes as in `moves.js`) or `sit`. Evidence and references go in the entry too.

After changing a script or stylesheet, bump its `?v=` in `index.html` and `exercises.html` so browsers don't mix old and new files.

## Rebuild the figures

Needs Python with `numpy` and `Pillow`, a checkout of [makehuman](https://github.com/makehumancommunity/makehuman), and the unzipped [system assets pack](https://static.makehumancommunity.org/assets/assetpacks/makehuman_system_assets.html).

```bash
python3 build_figures.py path/to/makehuman/makehuman/data path/to/system_assets m
python3 build_figures.py path/to/makehuman/makehuman/data path/to/system_assets m foot   # only the bare feet
```

## Accuracy

Balanchine text follows published excerpts of Suki Schorer's *Suki Schorer on Balanchine Technique*. Vaganova, Cecchetti and general entries follow Gail Grant's *Technical Manual and Dictionary of Classical Ballet*. Text with a dotted underline on the page is inferred, not sourced. Joint angles and timing are estimates. Check with a teacher before teaching from it.

## Credits

Body meshes, rig, skins, hair and eyes in `m/` derive from [MakeHuman](https://static.makehumancommunity.org/about/license.html) assets, released under CC0. Rendering uses [three.js](https://threejs.org) r128 (MIT), loaded from cdnjs.
