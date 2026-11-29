# Changes

## 0.2.2 (2026-11-29) — ALPHA

Needs VR room 0.2.3 or later (version 2026112904). Update both plugins together.

- **The face is drawn on the skin unless you chose the screen face.** A saved avatar that never
  chose a face style (avatars saved before face styles existed, or a saved design that cannot be
  read) now has the face drawn on the skin. Before, it got the screen face.
- **The screen face is a device now.** The first screen face was near black, with white eyes and
  a white mouth, set on a human head, and it read as blackface. VR room 0.2.3 draws it as a plain
  rounded screen of lit, coloured glass in a grey frame, standing in front of the face, with the
  face on it as display graphics. The glass takes your accent colour when that is green, teal,
  cyan, blue, indigo or purple, and is teal otherwise. It never has a nose, a moustache or a
  beard on it. People who chose the screen face keep it, in the new look.
- **New pictures for the plugin page:** the designer and the costumes, taken again with the drawn
  face. The live-room picture, which showed the old screen face, is gone.

### Updating

Install VR room 0.2.3 and this release together, then run the site upgrade. Saved avatars are
kept: nothing is changed in the database, and the default applies when an avatar is shown.
After upgrading, reload any page with a VR room or the avatar designer that was open during the
upgrade.

### Known gaps

- Nothing in this release has been tried in a headset yet.
- The screen face was judged on rendered pictures of every skin tone, head shape, hair style,
  hat and accent colour, not yet by people in a live room.
