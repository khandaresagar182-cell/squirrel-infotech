# Home hero — painted meadow plate

The home hero (`meadow` in `woodland.mjs`) draws a 1920 × 1080 frame anchored to the
**lower right**. Desktop crops up to the top 25 %, and phones show only the right ~60 %.
The animated squirrels are separate layers, so the painting is an empty stage.

## How to generate

- **ChatGPT**: start a new chat, attach `assets/studio/squirrel-foraging.webp` and
  `assets/studio/squirrel-reach.webp` (style reference), paste Prompt 1, and ask for a
  wide 16:9 image. Ask for "the same image, higher resolution" if it comes back small.
- **Google Flow**: create an image, set the aspect ratio to **16:9 landscape**, add the
  same two squirrel images as reference ("ingredients"), and paste Prompt 1.

Generate 3–4 options and pick the one with the **clearest trunk and long branch** and
the **calmest upper-left sky**. Save the PNG to `assets/image/home/hero/hero-meadow.png`.
The hero loads `assets/studio/hero-meadow-1440.webp` and `hero-meadow-2880.webp`, which
`bake-meadow.mjs` currently draws from `meadowBackdrop()`. A painted plate replaces those
two files (1440 × 810 and 2880 × 1620), and the squirrel cast in `woodland.mjs` is then
re-registered to the new tree: climb routes, the branch seat, the root seat and the run paths.

---

## Prompt 1 — background plate (recommended)

```
Create a wide 16:9 landscape illustration (at least 1920×1080) to be used as the full-width hero background of a website for an IT training and software development institute.

STYLE
Refined naturalist painting, like a premium wildlife field-guide plate or an editorial book illustration: hand-painted gouache and watercolour, fine visible brushwork, soft edges, rich but natural colour, gentle morning sunlight from the left with long soft shadows. Match the painting style, lighting and warm red-orange tones of the attached squirrel illustrations. Not photorealistic, not 3D, not cartoon, not pixel art, no outlines.

COMPOSITION (important: website text and animated squirrels will be layered on top)
- Right 35%: one majestic, ancient oak tree. Its thick trunk with deep vertical bark grooves rises from the lower right and is cropped by the right edge; the canopy fills the top-right corner and is cropped by the top edge. A long, sturdy, almost horizontal branch reaches left from the trunk at about 35–40% of the image height. Large mossy roots spread across the ground at the base, with a few acorns and walnuts lying between them.
- Left 55%: calm open sky, clear pale blue at the top fading to warm cream near the horizon, with a few soft cumulus clouds. Keep the upper-left area quiet and low in detail; a headline will sit there.
- Horizon at about 72% of the height: hazy, flat-topped Sahyadri hills of the Deccan plateau. On a distant low hill near the middle of the frame, a small cluster of modern glass-and-white office buildings and a slim communications tower: a technology campus softened by atmospheric haze so it feels part of the landscape, never dominant.
- Foreground (bottom 25%): lush meadow grass with small cream, yellow and orange wildflowers, and a soft earthy footpath winding from the lower-left corner toward the base of the tree.
- Keep the trunk, the long branch, the roots and the meadow free of animals. Squirrels are added separately as animated layers.
- Keep the top 12% simple (sky or foliage only); it is cropped on some screens.

PALETTE
Sky blues, warm creams, fresh and deep greens, bark browns, and a few oak leaves turning burnt orange (#FF8445) to echo the brand colour.

DO NOT INCLUDE
People, animals, laptops, computers, phones, screens, bags, books, notebooks, signs, text, letters, numbers, logos, watermarks, borders or frames.
```

## Prompt 2 — all-in-one still (optional, no animation)

Use Prompt 1, but replace the "Keep the trunk… free of animals" line with:

```
- Five red squirrels in the same painted style as the reference: two spiralling up the trunk mid-climb, one sitting on the long branch nibbling a hazelnut held in its front paws, one among the roots eating an acorn, and one bounding across the footpath toward the tree.
```

and remove "animals" from the DO NOT INCLUDE list. The squirrels will be static.

## Prompt 3 — extra squirrel poses (optional, ChatGPT only)

Attach the same references, then for each pose:

```
A single red squirrel in exactly the same painted naturalist style, lighting and colours as the attached reference, [POSE]. Full body including the whole tail, nothing cropped. Transparent background, PNG, no shadow, no ground, no text.
```

Poses: "sitting upright on its haunches holding a walnut to its mouth, side view facing right" ·
"clinging head-up to a vertical tree trunk mid-climb, seen from the side, facing up" ·
"lying along a branch with its tail draped down, looking toward the viewer".
