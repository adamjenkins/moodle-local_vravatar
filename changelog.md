# Changelog

All notable changes to this plugin are documented here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [0.2.7] - 2026-12-15

### Added

- Picture icons for each brow, eye, nose and mouth choice, drawn by the avatar's own face code
  (`vrroomruntime_builtin/live/avatarface-lazy`: `faceLayout`, `drawBrows`, `drawEyes`, `drawNose`, `drawMouth`) on a
  faint face between the eyes and the mouth; outlines of the real head shapes (without the neck, on a guide grid),
  hairstyles and ears (with rim and bowl) (`amd/src/icons.js`, `amd/src/tiles.js`).
- Each new choice is said aloud (`announcechoice`).

### Changed

- Each feature's choices are one row that scrolls sideways, the rows stacked; the left and right keys choose along a
  row, the up and down keys move between rows; "Earlier choices" and "More choices" buttons (`rowback`, `rowon`) and
  faded ends for a mouse (`amd/src/tilegrid.js`, `templates/designer.mustache`, `styles.css`).
- On a phone: the part buttons in one line that scrolls, tighter rows, the choices a screen tall so the preview strip
  sticks on any part, Save at the bottom of the screen under the rows, and room under the last row so it scrolls clear
  of a floating corner button (`styles.css`).

### Fixed

- In a right-to-left language the designer's part tabs go the way the arrow keys point: the right key reaches the
  tab on the right, the one before (`amd/src/tabs.js`). The designer's rows of choices, new since 0.2.6, show their
  faded ends and scroll with their "Earlier choices" and "More choices" buttons the right way in such a language too
  (`amd/src/tilegrid.js`). Tested in `tests/js/rtl.test.mjs`, the plugin's first node test
  (`node --import ./tests/js/support/amd-names.mjs --test tests/js/*.mjs`).

### Tests

- Behat (`tests/behat/designer.feature`): reads whether a tile is chosen through the field step (a `:checked` CSS step
  read the page's first HTML); the rows and their keys. PHPUnit `tests/output/designer_test.php`: the rows' context.

### Unchanged

- Still needs mod_vrroom and vrroomruntime_builtin 2026120200 (0.2.5), and `composer.json` `^0.2.5`: the icons call
  only `faceLayout`, `drawBrows`, `drawEyes`, `drawNose` and `drawMouth`, which mod_vrroom v0.2.5 exports with the same
  signatures (`git show v0.2.5:runtime/builtin/amd/src/live/avatarface-lazy.js`); with older face code the icons
  draw that version's faces, as the avatars do.

## [0.2.6] - 2026-12-11

### Fixed

- On a phone the designer's eight tabs no longer squeeze their names out of the tab ("Accessories", and "Costume" on
  the narrowest phones, ran past the tab's edge): each tab is as wide as its name, and the row scrolls sideways where
  they do not all fit (`styles.css`).

### Tests

- `tests/local/access_test.php`: the page's access check (`\local_vravatar\local\access::require_designer()`, now
  used by `index.php`) sends someone who is not logged in to the login page without logging them in as guest, and
  refuses the guest account and a user without `local/vravatar:edit`. Behat: someone who is not logged in is sent to
  the login page.

### Unchanged

- Still needs mod_vrroom and vrroomruntime_builtin 2026120200 (0.2.5), and `composer.json` `^0.2.5`: nothing in this
  release uses anything newer. Tried with VR room 0.2.6 (2026120600) on Moodle 5.3.2.

## [0.2.5] - 2026-12-06

### Changed

- Moodle 5.2 dropped (owner, 2026-12-05): `version.php` `requires` 2026100500 (5.3.0) and `supported`
  `[503, 503]`; `composer.json` `moodle/moodle` `>=5.3 <5.4`; README and the camp listing say 5.3 only. CI
  already ran 5.3 only.
- Designer tiles for what sits on the face (eyes, brows, nose, mouth, skin details, facial hair) are framed
  on the face and jaw (VR room's `skull`, `facescreen`, `nose`, `beardface` and `beardlower` parts) without
  the hair, so long hair no longer leaves the face small (`amd/src/tiles.js` framing `features`,
  `classes/output/designer.php`). A part missing from the avatar is skipped and the head framing is kept.
- Still needs mod_vrroom and vrroomruntime_builtin 2026120200 (0.2.5): every part the tiles frame is drawn
  by that version.

### Added

- `tests/upgrade_test.php`: the 2026120200 upgrade step (tattoos removed) removes both tattoo settings and the
  tattoo keys of every saved design, and leaves everything else alone.

## [0.2.4] - 2026-12-02

### Removed

- Tattoos, both the generic and the traditional cultural designs (owner, 2026-12-02, on cultural
  advice): the four tattoo slots (`tattoo1` to `tattoo4` with their `at`, `size`
  and `ink` keys), the settings `allowtattoos` and `allowculturaltattoos`, the tattoo parts and tiles
  of the Accessories tab, and their strings. `design::clean()` drops tattoo keys like any unknown key.
  The Accessories tab is now named "Accessories".

### Added

- Neckwear `pounamu` (a plain pounamu toki, the blade of an adze, on a dark cord) and `bone` (a
  plain bone drop on a cord), in the jewellery group. They are drawn by mod_vrroom 0.2.5's avatar
  builder.
- Needs mod_vrroom and vrroomruntime_builtin 2026120200 (0.2.5).
- Upgrade step 2026120200: it unsets the two tattoo settings and removes the tattoo keys from every
  stored design, keeping the rest of each design.

### Tests

- PHPUnit `design_test::test_tattoos_removed` (a design or stored preference with tattoo keys
  loads without them) and `test_pendants`; `designer_test::test_accessories_tab` (no tattoo parts
  whatever the old settings say; the pendants are offered and named). Behat: a pounamu pendant is
  saved without JavaScript, and no tattoo is offered.

## [0.2.3] - 2026-12-01

### Changed

- Maturity: beta (`MATURITY_BETA`; it was alpha). No code change since 0.2.2.

## [0.2.2] - 2026-11-29

### Changed

- `design::defaults()` `face` is `drawn` (it was `plate`), so a stored design without `face`, with
  an unknown value, or one that falls back to the defaults is drawn on the skin; only a design that
  chose `plate` keeps the screen face (owner, 2026-11-29: the first screen face read as blackface).
  `design::standard()` was already drawn.
- Needs mod_vrroom and vrroomruntime_builtin 2026112905 (0.2.3), whose avatar builder draws `plate`
  as a coloured device screen with no nose or facial hair on it, and defaults `face` to `drawn`.
- Listing screenshots: the designer and costumes taken again with the drawn face; the live-room
  shot (the old screen face) removed.

### Tests

- PHPUnit `design_test::test_face_defaults_to_drawn` (defaults, clean() without `face` and with
  unknown values, load() and load_many() of a stored design without it, standard()); Behat: the
  designer starts on the drawn face.

## [0.2.1] - 2026-11-29

### Added

- The face, hair and headwear keys of VR room's avatar modules (`avatarface`, `avatarhair`,
  `avatarheadwear`, `avatarhead`): `eyecolor`, `eyespace`, `browcolor`, `mouth`, `lips`,
  `earshape`, `freckles`, `cheeks`, `marks`, `lines`, `makeup`, `hairgrey`, `beardcolor`, `eyewear`,
  `eyewearcolor`, and many new values of `head`, `eyes`, `brows`, `nose`, `hair`, `beard` and
  `hat` (`design::MODULE_KEYS`, `MODULE_DEFAULTS`). New keys default to the look before them;
  `glasses` now follows `eyewear` (an old document with glasses wears `classic`).
- 50 costumes made in code by `avatarwardrobe` (`design::WARDROBE`): outfit values with no model
  and no asset, drawn live on the user's avatar in the designer, under 11 new costume categories.
  The traditional dress among them is drawn from general knowledge (wrap and closure directions
  included) and has not been reviewed by people who wear it.
- The designer's Face, Hair and Extras tabs are split into sections shown one at a time
  (`amd/src/tabs.js` `setupParts()`); costumes show one category at a time, opening on the
  category of the costume worn; tile pictures are drawn only for what is in view.
- The full-length preview with moving arms, walk and wave buttons; a "Bust a move" button
  (`data-action="demomove"`) that plays the avatar builder's moves (`avatar.move()`, VR room's
  `avatarmotion` `MOVES`), and moves played by themselves in the full-length view (not with
  `prefers-reduced-motion`). The wave in that view is the builder's wave move. A list beside the
  button plays a move by name (`move_<id>` strings): wave, hattip, dab, horseride, macarena,
  letters, chicken, zombie, moonwalk, twist, runningman, charleston, cancan, sprinkler, robot,
  disco, shuffle, spin, jump. The floss was taken out again (no `move_floss`).
- `facelayout` (`balanced` by default; `higheyes`, `loweyes`, `longnose`, `compact`): the face's
  vertical layout, in the face tab's first section.
- Hats `piratehat` (skull and crossbones, feather) and `fez`.
- Accessory keys `neckwear`, `chest`, `earrings`, `hairflower`, `wristleft`, `wristright`,
  `ankleleft`, `ankleright`, `metal` and `fabric` (VR room's `avataraccessory`), in a new
  Accessories tab.
- Tattoo keys `tattoo1`..`tattoo4` with `…at`, `…size` and `…ink` (VR room's `avatartattoo`);
  `design::clean()` mirrors its `cleanTattoos()` and drops the sets the site does not allow
  (`allowtattoos`, default on; `allowculturaltattoos`, default off; `design::refused_tattoos()`).
- Hand style `natural` (the default, also for `design::standard()` and the looks).
- `local_vravatar_save_design` and `local_vravatar_get_design` return the new keys.

### Changed

- The six looks and `design::standard()` use the new choices, with cartoon hands in the skin tone.
- Names: `hair_long` "Long straight", `hat_cap` "Baseball cap", `beard` "Facial hair".
- The glasses checkbox is replaced by the eyewear tiles.

### Removed

- Hand styles `sphere` and `mitten`: `design::clean()` reads them as `natural`
  (`design::RETIRED_HANDS`), as VR room's `avatarhands` `HAND_FALLBACK`.
- The costume models `blocky-a` to `blocky-r`, `pirate-captain`, `pirate-woman` and `hat-pirate`
  (models, thumbnails, manifest entries, strings, `thirdpartylibs.xml` entries, credits), the
  `pirate` costume category and `costumes::HATS`. `design::clean()` reads old designs as
  `pirate-captain` → `captain`, `pirate-woman` → `deckhand`, `blocky-*` → `none` and hat `pirate` →
  `piratehat` (`RETIRED_OUTFITS`, `RETIRED_HATS`, mirroring avatarmodel's `cleanAppearance()`), so
  the designer and live rooms show them alike; the hook sends no asset for them.
- The one-piece costume models whose arms could not move: `business-dude`, `suit-tie`,
  `mini-male-a` to `-f`, `mini-female-a` to `-f`, `sunflower`, `cactus`, `alien-green`, `alien-pink`,
  `lalobot`, `robot-screen` (models, thumbnails, manifest entries, strings, `thirdpartylibs.xml`
  entries, README credits) and the costume categories `suit`, `plant`, `alien`, `robot` and
  `characters`. `design::clean()` reads them through `RETIRED_OUTFITS` (as avatarmodel's
  `cleanAppearance()`): `business-dude`, `suit-tie`, `mini-male-d` → `suit`; `mini-male-a`, `-b`,
  `mini-female-a`, `-b` → `summer`; `mini-male-c` → `police`; `mini-male-e` → `tracksuit`;
  `mini-male-f`, `mini-female-f` → `explorer`; `mini-female-c` → `skirt`; `mini-female-d`, `-e` →
  `office`; `alien-green`, `alien-pink` → `astronaut`; `sunflower`, `cactus`, `lalobot`,
  `robot-screen` → `none`. The four screen devices stay.

### Fixed

- The designer page passed its settings through `js_call_amd()` (over 1024 characters, a
  debugging warning on sites with developer debugging); they are now in a data attribute.

### Changed (loading)

- `amd/src/designer.js` and `amd/src/tiles.js` import `vrroomruntime_builtin/three-lazy` and the
  avatar modules by their `-lazy` names (`live/avatarmodel-lazy`, `live/avatartattoo-lazy`,
  `live/avatarwardrobe-lazy`), which core leaves out of `core/first.js`
  (`lib/classes/requirejs.php`); the comments in `classes/local/design.php` and
  `classes/output/designer.php` that point to them follow.
- The designer's start-up and the tile drawing are split into smaller functions
  (`startPreview()`, `dress()`, `closeUp()`), for CI's lint at `--max-warnings 0`.

### Dependencies

- Requires mod_vrroom 2026112901 (0.2.1), which has the `-lazy` modules, the avatar parts above and
  `RETIRED_OUTFITS` (`version.php` `dependencies`); `composer.json` requires
  `adamjenkins/moodle-mod_vrroom` `^0.2.1`.

### Known gaps

- Not yet tried in a headset; the dances and the raised hand were judged only on screen.
- The cultural tattoo set (off by default), including the Māori-style face and chin designs, and the
  traditional dress await review by people from those cultures.
- VR room's See yourself can show the own avatar standing in the seat the first time it is turned on
  after sitting (fixed in the next VR room release); a seated avatar with its legs folded upward was
  seen once on 2026-11-29 and not reproduced.

## [0.2.0] - 2026-11-27

### Added

- Appearance keys `hands` (sphere, mitten, cartoon, glove, robot, paw) and `handcolor` (skin or a
  named colour), and `face` (`plate`, the face screen, or `drawn`, on the skin). Defaults keep the
  0.1.x look.
- Six ready-made looks (`classes/local/presets.php`), Surprise me, Undo and Redo on the designer.
- A coached start: tips over the preview on a first visit (`amd/src/coach.js`; a cookie records
  that they were seen).
- `db/uninstall.php`: uninstalling removes every user's `local_vravatar_design` preference.

### Changed

- The designer shows its choices on tabs as picture tiles and large swatches (`amd/src/tabs.js`,
  `amd/src/tiles.js`), with a save bar that stays in view, an unsaved-changes warning, and a
  preview that frames the part being chosen and stays in view on phones.
- Users with no saved design get `design::standard()` in live rooms and from
  `local_vravatar_get_design`: a drawn face, short brown
  hair, a white accent, and a body colour and skin tone picked from the user id.
- Requires mod_vrroom 2026112700 (0.2.0), whose avatar builder draws the hand styles and faces;
  `composer.json` requires `adamjenkins/moodle-mod_vrroom` `^0.2`.

## [0.1.3] - 2026-11-15

### Added

- `composer.json` (package `adamjenkins/moodle-local_vravatar`, type `moodle-local`, requiring `moodle/moodle` `>=5.2 <5.4` and `moodle/composer-installer` `^1.0`, plus `adamjenkins/moodle-mod_vrroom` `^0.1`) for installing from Packagist.

## [0.1.2] - 2026-11-10

### Added

- Plugin icon `pix/icon.svg` (24x24 line icon of a person, house style), shown on `/admin/plugins.php`.

### Changed

- `$plugin->version` 2026111000, `$plugin->release` 0.1.2. No code changes.

## [0.1.1] - 2026-10-11

### Added

- Camp listing screenshots with captions (`.camp/screenshots/`, `screenshots:` in `.camp/listing.yml`).
- `.gitattributes` with export-ignore rules (`.github`, `.gitattributes`, `.gitignore`, `.camp`,
  `tests`, `node_modules`), which camp's release workflow requires; v0.1.0 failed to publish to
  camp without it.

### Changed

- `$plugin->version` 2026101100, `$plugin->release` 0.1.1. No code changes.

## [0.1.0] - 2026-10-11

ALPHA. First release, Moodle 5.2 and 5.3, requires mod_vrroom 2026101001.

### Added

- camp registry listing (`.camp/listing.yml`) and release workflow
  (`.github/workflows/camp-release.yml`).
- `index.php` "My VR avatar" designer (template `local_vravatar/designer`, AMD `local_vravatar/designer`
  drawing the preview with `vrroomruntime_builtin/live/avatarmodel`), linked through
  `local_vravatar_myprofile_navigation()`.
- `\local_vravatar\local\design`: the `vrroom-avatar/1` allowlist (`clean()`, 2 KB cap), stored in the
  user preference `local_vravatar_design`.
- Web services `local_vravatar_save_design` and `local_vravatar_get_design` (current user only,
  capability `local/vravatar:edit`).
- Listener of `\mod_vrroom\hook\avatar_appearance` filling each live-room peer's design and profile
  picture URL.
- Setting `local_vravatar/allowpicture` (default on).
- Privacy provider (user preference, live-room participants as an external location).
- PHPUnit tests, Behat feature (`@local_vravatar`; the WebGL preview scenario is `@local_vravatar_webgl`)
  and a GitHub Actions workflow.
- Hair and heads in `vrroom-avatar/1` (all optional, each defaulting to the earlier look): `hair`
  14 styles, `haircolor` 10 colours, `head` round/square/oval/heart, new `skin` (match + 8 tones),
  `eyes`, `brows`, `nose`, `ears` (flag), `beard` (in the hair colour), and the reserved `outfit`
  (only `none`). The designer page shows them under four headings; `local_vravatar_save_design` and
  `local_vravatar_get_design` return the new keys.
- Costumes: `costumes/<id>.glb` (45 models: 44 outfits of kind body or device, and the accessory
  `hat-pirate`), the manifest `costumes/costumes.json`, thumbnails `pix/costumes/<id>.png`,
  `\local_vravatar\local\costumes`, credits in `thirdpartylibs.xml` and the README. `outfit` takes
  `none` or a manifest id of kind body/device; `hat` gains `pirate`. The hook listener passes the
  models' URLs as `set_appearance()`'s `$assets` (`outfit`, `hat`); the designer has a Costume
  section (thumbnail radio grid by category, CC BY credits, a credits list) and passes the assets to
  the avatar builder. `outfit` is `PARAM_ALPHANUMEXT` in the web service structure and the no-JS
  form (costume ids have hyphens).
- Colours: `black` and `white` added to the body and accent colours (14 in all). The suits keep a
  black suit and white shirt and tint only the tie with the accent colour. The aliens have long
  fingers, the Kenney Mini characters stand straight, and the robot's lamps are larger and glow.
- Designer preview: frames only the visible parts (the hidden head no longer crops device
  costumes), fits wide costumes in the whole view, and reframes once a costume has loaded.
- Designer: sticky preview offset by Boost's `--navbar-height`; the face-view framing includes the
  name label; the zoom button is a toggle with `aria-pressed` (string `showface` removed).
- `$plugin->version` 2026101001 (new strings, templates and the mod_vrroom dependency).
