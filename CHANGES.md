# Changes

## 0.2.1 (2026-11-29) — ALPHA

Needs VR room 0.2.1 or later (version 2026112901): its avatar builder draws the new faces, hair, hats,
glasses, costumes and legs, and its avatar code now has new module names (`…-lazy`) that this
release asks for. Update both plugins together (see "Updating" below).

- **Faces that look like you:** 12 head shapes, 21 eyes with 17 eye colours (two different ones
  too) and 5 spacings, 20 eyebrows in any hair colour, 15 noses, 16 mouths, 15 lip colours, ear
  shapes, cheeks, freckles, moles, birthmarks and face paint, age and expression lines, and
  make-up. Every choice is open to everyone; nothing is named, grouped or ordered by gender.
- **Hair:** 41 styles, from cropped and thinning to coils, braids, twists and locs, grey at the
  temples or salt and pepper, and 19 kinds of facial hair in their own colour.
- **Hats and glasses:** 33 hats (everyday, smart, faith and tradition, work and uniform,
  celebration, dress-up) and 17 kinds of glasses and sunglasses in 13 frame colours.
- **50 new costumes** made by the avatar builder itself, worn by your own avatar (your body, skin,
  face and hair): travel, work, service, health, science, school, everyday, formal, traditional
  dress, sport, and fun and fantasy. The traditional dress (yukata, hanbok, sari, qipao, kurta,
  dashiki, kilt) is a simplified drawing from general knowledge, not reviewed by people who wear
  it; corrections are welcome.
- **Easier to browse:** the Face, Hair and Extras tabs show one section at a time (for example
  Eyes, or Nose and mouth), costumes one category at a time, and long lists come under headings.
  Only the pictures in view are drawn.
- **Legs and walking:** the preview shows the whole avatar, arms that move, and buttons to see it
  walk and wave.
- **A real wave, and moves:** the wave raises the arm to the side and rocks the forearm, palm to
  the front. "Bust a move" plays a short dance, and the list beside it picks one by name: the dab,
  the horse-riding dance, the Macarena, the arm letters (Y-M-C-A), the chicken dance, the zombie
  walk, the moonwalk, the twist, the running man, the Charleston, the can-can kick, the sprinkler,
  the robot, the disco point, a step-touch, a spin, a star jump, and a hat tip when you wear a hat.
  Arms and legs both move. In the full-length view the avatar now and then plays one by itself,
  unless your device asks for reduced motion.
- **A better-balanced face:** the eyes, nose and mouth sit lower and the chin is shorter on every
  head shape. A new "Face layout" choice (balanced, high eyes, low eyes, long nose, compact) moves
  them a little more. Avatars saved before get the new balanced layout.
- **More hats:** a pirate tricorne with a skull and crossbones and a feather, and a fez; the
  fedora and the cowboy hat were reshaped so they read at a glance.
- **Accessories:** a new Accessories tab with neckwear (ties, scarves, chains, pearls, a medal, a
  lanyard), a pin or flower on the chest, earrings, a flower behind the ear, something on each
  wrist and each ankle, in gold, silver, rose gold or black and any fabric colour. They move with
  the avatar and hide under costumes that cover them.
- **Tattoos:** up to four, each a design, a place, a size and an ink, on bare skin. The site
  setting "Tattoos on avatars" (on by default) turns them off. A second set in the style of
  traditional cultural tattoos (Māori-style kirituhi, Samoan, Hawaiian, Filipino batok, Amazigh,
  mehndi, Japanese irezumi, Celtic knotwork) is offered only when "Traditional cultural tattoos"
  is turned on (off by default); it is drawn from general knowledge and not yet checked by people
  from those cultures.
- **Hands:** a new natural hand, now the default; the cartoon, glove, robot and paw hands were
  redrawn slimmer, and every style can point and make a fist. The round and mitten hands were
  retired: avatars saved with them get natural hands.
- **The ready-made looks** were redone with the new choices, across ages, with skin-toned hands;
  the standard look has cartoon hands in the skin tone and natural hair and eye colours.
- **Removed:** the 18 Blocky characters, the two pirate models and the pirate hat model. Avatars
  saved with them keep working: the pirates become the new pirate captain and deckhand, a Blocky
  character the plain clothes in your own colours, and the pirate hat the pirate tricorne.
- **Removed: the costume models whose arms could not move** (they could not wave, dance, reach in a
  headset, walk or sit): the two suits, the twelve Mini characters, the sunflower, the cactus, the
  two aliens and the two robots. The Costume tab now offers the 50 costumes made in code and the
  four screens (laptop, computer screen, old television, desktop computer). Avatars and room
  characters saved with a removed model wear the nearest costume made in code: the suits the suit,
  the Mini characters summer clothes, the police uniform, the suit, the office outfit, the skirt,
  the tracksuit or the explorer, the aliens the astronaut, and the plants and robots the plain
  clothes in your own colours.
- **Lighter pages:** the designer asks for VR room's 3D library and avatar code by their new
  names, which Moodle leaves out of the JavaScript every page loads; they now load only on the
  pages that use them.

### Updating

Install VR room 0.2.1 and this release together, then run the site upgrade. Moodle will not
upgrade this plugin on a site whose VR room is older than 0.2.1: the upgrade page lists the
missing dependency until VR room is updated. A site that updates VR room alone keeps the older
"My VR avatar" page, which asks for the avatar code by its old names: VR room 0.2.1 no longer has
them, so that page's JavaScript does not load and it shows its plain form without the preview
(choices can still be saved) until this plugin is updated too. Saved avatars are kept either way.
After upgrading, reload any page with a VR room or the avatar designer that was open during the
upgrade, so it loads the new code.

### Known gaps

- Nothing in this release has been tried in a headset yet; this release is for that testing.
- The dances and the raised hand were judged only on screen, never seen from inside a headset.
- The Māori-style face and chin designs (kirituhi) and the other traditional cultural tattoos
  are in the cultural set, which is off by default, and are waiting for review by people from
  those cultures, starting with a Māori reviewer.
- The traditional dress (yukata, hanbok, sari, qipao, kurta, dashiki, kilt) is drawn from general
  knowledge and has not been reviewed by people who wear it.
- The Charleston's arms, the zombie walk's second hand and the chicken dance's small beak
  pinches are the moves we are least sure of.
- In VR room's "See yourself", the first time it is turned on after sitting down, your avatar can
  stand with its legs sunk into the seat; turning "See yourself" off and on again seats it. The fix
  is in the next VR room release.
- A seated avatar was once seen with its legs folded upward in "See yourself" (2026-11-29, on a test
  site, during a test build); it has not been reproduced since. If you see it, note the room, the
  seat and what you did just before.
