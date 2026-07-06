# Enemy sprite prompts (individual frames)

Prompts for **one isolated creature per image** on a transparent background — the
same successful approach as the mammoth frames. Generating one animal per image
(not a row/sheet) is what prevents the overlap you saw.

## How to use
1. Generate each frame in **one ChatGPT conversation** so the cat stays consistent
   (after the first, you can say "same saber-tooth, same size, new pose").
2. Save each with the **exact filename** in its heading into `docs/art/reference/`.
3. Tell me they're in — I pack them into `sabertooth_anim.png` and switch on the
   animation (the enemy system already supports idle/walk/attack + facing flip).

## Rules baked into every prompt (why they avoid the overlap + fit the game)
- **One single saber-tooth, alone**, entire body inside the frame with a little
  margin — nothing cropped (tail, paws, fangs all visible).
- **Transparent background** — no ground, no shadow, no gradient, no scenery.
- **Side profile, facing RIGHT** (the game flips it to face Larry).
- **Same size and same ground line in every frame** — draw the cat at a
  consistent scale with its paws resting on the same invisible floor, so the
  walk/attack cycle doesn't jump.

---

## Still — `sabertooth_still.png`
```
A single saber-tooth cat, side profile facing right, standing still and alert — one animal only, centered, entire body inside the frame with a small margin (tail, all four paws, and the long sabre fangs fully visible, nothing cropped). 16-bit painterly pixel-art creature sprite. Muscular big cat with tan-and-orange fur, dark brown tiger stripes, a pale underside, and two long white sabre canine teeth. Transparent background — no ground, no shadow, no gradient, no scenery, no text. Draw it at a consistent size with its paws resting on an invisible floor line. Save as sabertooth_still.png.
```

## Walk 1 — `sabertooth_walk_1.png`
```
The same saber-tooth cat, side profile facing right, in a walking stride — front-left and rear-right legs reaching forward (mid-step). One animal only, centered, whole body in frame with margin, nothing cropped. Same tan-and-orange striped fur, pale underside, long white sabre fangs, same size as the other frames. 16-bit painterly pixel-art creature sprite. Transparent background — no ground, shadow, gradient, scenery, or text. Paws on the same invisible floor line as the still frame. Save as sabertooth_walk_1.png.
```

## Walk 2 — `sabertooth_walk_2.png`
```
The same saber-tooth cat, side profile facing right, in the opposite walking stride from walk 1 — the other diagonal pair of legs reaching forward. One animal only, centered, whole body in frame with margin, nothing cropped. Identical fur, stripes, fangs and size. 16-bit painterly pixel-art creature sprite. Transparent background — no ground, shadow, gradient, scenery, or text. Paws on the same invisible floor line. Save as sabertooth_walk_2.png.
```

## Strike 1 — `sabertooth_strike_1.png`
```
The same saber-tooth cat, side profile facing right, crouched and coiled to pounce — head lowered, haunches raised, muscles tense, mouth beginning to open to bare the sabre fangs (the attack wind-up). One animal only, centered, whole body in frame with margin, nothing cropped. Same fur, stripes, fangs and size. 16-bit painterly pixel-art creature sprite. Transparent background — no ground, shadow, gradient, scenery, or text. Paws on the same invisible floor line. Save as sabertooth_strike_1.png.
```

## Strike 2 — `sabertooth_strike_2.png`
```
The same saber-tooth cat, side profile facing right, lunging forward in a pounce — front paws thrust out and claws bared, jaws wide open showing the long white sabre fangs (the attack). One animal only, centered, whole body in frame with margin — front paws and tail not cropped. Same fur, stripes, fangs and size. 16-bit painterly pixel-art creature sprite. Transparent background — no ground, shadow, gradient, scenery, or text. Keep it roughly on the same invisible floor line (a small forward lunge is fine). Save as sabertooth_strike_2.png.
```

---

### Tips if a frame comes out wrong
- **Two cats / overlap again:** add "ONLY ONE cat, a single animal, no duplicates" at the top and regenerate.
- **Cropped fangs/tail/paws:** add "zoom out slightly, leave empty margin on all sides".
- **Size drift between frames:** paste the previous good frame and say "match this cat's size and proportions exactly, new pose".
- 2 walk + 2 strike frames are plenty; if you make more (e.g. 3 walk), just keep the naming sequential and tell me the count.
