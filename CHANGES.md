# Changes

## 0.2.6 (2026-12-11) — BETA

- **Designer tabs on a phone.** The eight tabs no longer squeeze their names out of the tab
  ("Accessories", and "Costume" on the narrowest phones, ran past the tab's edge). Each tab is now as
  wide as its name, and the row of tabs scrolls sideways where they do not all fit.
- **Tests for who may open the designer.** Someone who is not logged in is sent to the login page
  (never logged in as guest on the way), and the guest account and users without the
  *Design your own VR avatar* capability are refused. The page already did this; it is now tested.

Needs VR room 0.2.5 or later (version 2026120200), with its built-in run mode 0.2.5 (2026120200), as
0.2.5 did.

### Updating

Replace the plugin's files and run the site upgrade. There is no database change in this release.

### Known gaps

- Nothing in this release has been tried in a headset yet.
- Live rooms with real voice audio have not been tried with these avatars.
- The designer has not been tried in Firefox.

## 0.2.5 (2026-12-06) — BETA

- **Moodle 5.3 only.** Moodle 5.2 is no longer supported: the plugin needs Moodle 5.3.0 or later.
- **Clearer face tiles in the designer.** The tiles for eyes, eyebrows, nose, mouth, skin details and
  facial hair now show the face and jaw without the hair round them, so long hair no longer leaves the
  face small in the picture.

Needs VR room 0.2.5 or later (version 2026120200), with its built-in run mode 0.2.5 (2026120200), as
0.2.4 did.

### Updating

Replace the plugin's files and run the site upgrade. There is no database change in this release.

### Known gaps

- Nothing in this release has been tried in a headset yet.
- Live rooms with real voice audio have not been tried with these avatars.
- The designer has not been tried in Firefox.

## 0.2.4 (2026-12-02) — BETA

- **Tattoos removed.** The tattoos are gone from the designer, with both of their site settings
  (*Tattoos on avatars* and *Traditional cultural tattoos*), on cultural advice to leave tattoos
  out of the avatars.
- **Two new pendants** under Accessories > Neck and chest: a pounamu (New Zealand greenstone)
  pendant, a plain toki (adze blade) shape on a dark cord, and a plain bone drop on a cord.
  Both are plain forms, with no figure and no carved pattern.

Needs VR room 0.2.5 or later (version 2026120200), with its built-in run mode 0.2.5 (2026120200): its avatar
builder draws the two pendants and no longer draws tattoos.

### Updating

Replace the plugin's files and run the site upgrade. The upgrade removes the two tattoo settings
and takes the tattoo choices out of every saved avatar. Everything else in a saved avatar is kept.
An avatar saved with tattoos loads without them, and without an error, in the designer and in live
rooms.

### Known gaps

- Nothing in this release has been tried in a headset yet.
- The screen face was judged on rendered pictures of every skin tone, head shape, hair style,
  hat and accent colour. People have not yet tried it in a live room.
