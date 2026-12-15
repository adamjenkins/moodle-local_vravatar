# VR avatar — your own avatar for VR room live rooms

VR avatar (`local_vravatar`) lets each user design the avatar that stands for them in the live rooms
of [VR room](https://github.com/adamjenkins/moodle-mod_vrroom) activities. A user designs it once,
on their own **My VR avatar** page, and the same avatar follows them into every live room on the
site, in all their courses.

The avatar is put together from ready-made parts. Nothing is uploaded, there is no free text, so
there is nothing to moderate:

| Part | Choices |
|---|---|
| Head | 12 shapes: round · rounded square · oval · heart-shaped, long · wide · soft, and five jaw lines (angular, rectangle, diamond, pear, chiselled) |
| Skin tone | same as body colour (the standard look) · porcelain · fair · light · medium · tan · brown · dark · deep |
| Face style | the face drawn on the skin (the default), or a screen face: a coloured display screen in front of the face |
| Eyes | 21 shapes (cartoon, classic, open, lids and folds, tilted), 17 eye colours (two different ones too), 5 spacings |
| Eyebrows | 20 shapes, in the hair colour or any of the hair colours |
| Nose, mouth, ears | 15 noses, 16 mouths (smiles, calm, lips, braces, fun), ears on or off in 9 shapes |
| Face details | 15 lip colours, 12 cheeks (blush, dimples, shapes), 9 freckles, 15 marks (moles, birthmark, vitiligo, scar, bindi, face paint), 12 age and expression lines, 15 make-ups |
| Hair | 41 styles (cropped, short, thinning, medium, long, tied up, coils and afros, braids, twists and locs), grey at the temples or salt and pepper |
| Hair colour | black · brown · blonde · auburn · grey · white · red · pink · blue · purple |
| Facial hair | 19 styles (stubble, moustaches, chin, sideburns, beards), in the hair colour, greying, or any hair colour |
| Body | capsule · slim · broad |
| Colours | body colour and accent colour from 14 named colours (black and white among them, for a black suit with a white or black tie) |
| Costume | none, one of 50 outfits drawn on the avatar itself (travel, work, service, health, science, school, everyday, formal, traditional dress, sport, fun and fantasy), or one of 4 screen devices (a laptop, a computer screen, an old television, a desktop computer; see [Costumes and credits](#costumes-and-credits)) |
| Hands | natural · cartoon · gloves · robot · paws, in the skin colour or any of the named colours |
| Extras | 33 hats (everyday, smart, faith and tradition, work and uniform, celebration, dress-up), 17 eyewear (glasses, sunglasses, sport and safety, monocle, eye patch) in 13 frame colours |
| Accessories | neckwear (ties, scarves, chains, a pendant, a pounamu (New Zealand greenstone) pendant and a bone pendant on a cord, a medallion, pearls, a medal, a lanyard), a pin or flower on the chest, earrings, a flower behind the ear, bracelets and watches on each wrist, anklets on each ankle, in 4 metals and the accent or any named colour |
| Picture | the user's Moodle profile picture as a round badge on the face (shown by default; each user can untick it) |

The heads are stylised to match the bodies, not photographs. Every new part defaults to the look
avatars had before it existed, so a design saved earlier looks the same. A costume (key `outfit`)
takes the place of the body; a computer or a television takes the place of the head and the body
and shows the face (picture or camera) on its screen. Many costumes made in code take the accent
colour. Designs saved with a costume or hat
that is no longer shipped wear its replacement: the two pirate models become the pirate captain
and deckhand made in code, the Blocky characters the plain clothes in the user's own colours, and
the pirate hat model the tricorne. The one-piece models whose arms could not move (two suits,
the twelve Mini characters, the plants, aliens and robots) are no longer shipped either: each
becomes the costume made in code nearest to it (`design::RETIRED_OUTFITS`).

The page shows a 3D preview beside the choices, and the choices on tabs: **Looks** (six
ready-made looks and *Surprise me* to start from), Face, Hair, Body, Costume, Hands and Extras.
Every part is a picture tile: of the user's own avatar with that part, or for the brows, eyes,
nose and mouth a small picture of the feature on a faint face, and for the head's shape, the
hairstyles and the ears an outline of the real shape. Every colour and skin tone is a named swatch
(the names are read out by screen readers). Each feature's choices are one row that scrolls
sideways, the rows stacked: the left and right keys choose along a row (the way they point, in a
right-to-left language too), the up and down keys move between rows, and each new choice is read
out. No choice is named, grouped or ordered by gender. **Undo** and **Redo** step
through the changes, the **Save** bar stays at the bottom of the window and says when there are
unsaved changes, and **Reset to default** and **Stop using my avatar** (back to the standard look)
are below. On a first visit short tips over the preview name the next step (pick a look, change a
part, save); the *?* button shows them again. The preview frames what is being chosen (the head,
the raised hands, or the whole figure with its name tag), can be turned by dragging or with the
arrow keys, and moves gently unless the browser asks for reduced motion.
The preview is drawn by VR room's own avatar builder, so what a user designs is exactly what the
others see. Where a browser has a camera, *Try my camera on the preview* shows the user's camera on
the face of the preview, as others see it in a live room when the camera is on; that video stays
in the browser.

Without WebGL the page shows the same form with a short note instead of the preview, and the
choices are saved and used all the same. Without JavaScript the form still saves.

## Requirements

- Moodle 5.3 (`$plugin->supported = [503, 503]`). Moodle 5.2 is no longer supported.
- VR room (`mod_vrroom`) 0.2.5 (2026120200) or later, with its built-in run mode
  (`vrroomruntime_builtin`) 0.2.5 (2026120200): it provides the `avatar_appearance` hook (with the costume model
  addresses), the bundled three.js and the avatar builder this plugin uses.
- Avatars appear in VR room's **built-in live mode**. The companion run mode keeps its standard
  avatars for now.

## Installation

1. Copy this repository to `public/local/vravatar` in your Moodle code (Moodle 5.x keeps plugins
   under `public/`).
2. Visit *Site administration > Notifications* to install it.
3. Optionally review *Site administration > Plugins > Local plugins > VR avatar*.

Users find **My VR avatar** on their own profile page (*Miscellaneous*), or at
`/local/vravatar/index.php`. A site that wants it in the user menu can add
`My VR avatar|/local/vravatar/index.php` to *Appearance > Navigation > User menu items*.

## Settings

| Setting | Default | What it does |
|---|---|---|
| Profile picture on avatars (`local_vravatar/allowpicture`) | on | Lets users show their profile picture on their avatar. When off, nobody's picture is sent to live rooms; the users' own choice is kept for when it is turned on again. |

Capability `local/vravatar:edit` (user context, allowed for the authenticated user role): design your
own avatar. Nobody can edit another person's avatar.

## How it works

The design is stored as one user preference, `local_vravatar_design`: a small JSON document
(`vrroom-avatar/1`, at most 2 KB) with only the allowed keys and names above. It is cleaned
against that allowlist when it is saved and again whenever it is read: unknown keys and values
are dropped. It is saved through the plugin's own web service, `local_vravatar_save_design`, which
saves only for the current user (`local_vravatar_get_design` reads it back).

When VR room builds the list of the people in one live room it dispatches the
`\mod_vrroom\hook\avatar_appearance` hook. This plugin listens and fills in the saved design of each
person in the list, and the address of their normal Moodle profile picture when the site allows it,
the user chose it and the user has a picture (an uploaded one, or a Gravatar where the site uses
them). So a person's design reaches only the people in the same live room, next to the name VR room
already shows them. A design with a costume model also gives the address of that
model (`/local/vravatar/costumes/<id>.glb`), which the avatar builder loads.

The costume models are static files of this plugin: `costumes/<id>.glb`, listed in
`costumes/costumes.json` (id, kind, category, credit, licence, source, whether it takes the accent
colour, thumbnail), with thumbnails in `pix/costumes/<id>.png`. The web server serves them like the
plugin's other static files (with Moodle 5.x's `public/` layout the plugin is at
`public/local/vravatar`, the site's document root, so the address is `<wwwroot>/local/vravatar/costumes/<id>.glb`).
A server that refuses unknown file types should serve `.glb` as `model/gltf-binary` (or
`application/octet-stream`, as nginx and Apache do by default).

## Without this plugin

VR room's live rooms work exactly the same without it: everyone has the standard look, a simple
figure in a colour worked out from their anonymous id in the room. A user who has not saved a
design, or who chose *Stop using my avatar*, gets this plugin's standard look instead: a friendly
figure with a drawn face, short hair and a skin tone and body colour that are always the same for
that person. Webcams in live rooms are
part of VR room itself and work with or without this plugin; this plugin only changes how the
avatar around the video looks.

## Privacy

- Stored: the user preference `local_vravatar_design` (the design).
- Shared: the other participants of a live room receive the design and, if chosen and allowed, the
  address of the profile picture, while they are in the same room. Nothing is sent outside the
  site by this plugin.
- The privacy provider describes this, exports the design as a user preference and deletes it
  with the user's data in their user context.

## Costumes and credits

The screen devices are other authors' work, adapted for avatars (the head removed, or the screen
marked as the face screen; turned to face forward, scaled to the avatar, textures made smaller).
They are CC0 (public domain) except one that is CC BY 3.0, whose author must be credited: the
designer shows the credit under it and lists the credits of every model in *Credits for
the costume models*. Each model is also listed in `thirdpartylibs.xml`. The thumbnails are rendered
from the models and carry the same licence.

The CC BY 3.0 legal code is not copied into this plugin; it is at
<https://creativecommons.org/licenses/by/3.0/legalcode>. CC0 1.0:
<https://creativecommons.org/publicdomain/zero/1.0/legalcode>.

| Costume | Id | Kind | Model | Author | Licence |
|---|---|---|---|---|---|
| Laptop (Computers) | `device-laptop` | device | [Laptop](https://poly.pizza/m/GnbwSUiVty) | Kenney | CC0-1.0 |
| Computer screen (Computers) | `device-monitor` | device | [Computer Screen](https://poly.pizza/m/V5Qo141OcB) | Kenney | CC0-1.0 |
| Old television (Computers) | `device-tv` | device | [Television Vintage](https://poly.pizza/m/aSmz6H8aeu) | Kenney | CC0-1.0 |
| Desktop computer (Computers) | `device-computer` | device | [Simple computer](https://poly.pizza/m/doMMnviJrGi) | Robert Schlyter | CC-BY-3.0 |

## Licence

GNU GPL v3 or later; see `LICENSE`. The costume models: see [Costumes and credits](#costumes-and-credits).

© 2026 Adam Jenkins <adam@wisecat.net>
