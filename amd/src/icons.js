// This file is part of Moodle - http://moodle.org/
//
// Moodle is free software: you can redistribute it and/or modify
// it under the terms of the GNU General Public License as published by
// the Free Software Foundation, either version 3 of the License, or
// (at your option) any later version.
//
// Moodle is distributed in the hope that it will be useful,
// but WITHOUT ANY WARRANTY; without even the implied warranty of
// MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
// GNU General Public License for more details.
//
// You should have received a copy of the GNU General Public License
// along with Moodle.  If not, see <http://www.gnu.org/licenses/>.

/**
 * Icons of the face's drawn features for the designer's tiles: brows, eyes, a nose, a mouth.
 *
 * Each icon is drawn by VR room's own face drawers (live/avatarface: drawBrows, drawEyes, drawNose,
 * drawMouth) through their FaceEnv contract, on a plain canvas: dark ink on a pale skin with nothing
 * else of the face, so the shape of the choice is what the tile shows, and it is always the shape the
 * avatar gets. All the icons of one key share one frame (the box round every value of the key drawn),
 * so a short brow shows shorter than a long one. A key's frame and icons are drawn once a page.
 *
 * A nose alone, seen from the front, reads as a mouth, so a nose is drawn in its place on a face: the middle
 * of a face round it (the cheeks' outline, the eyes as dots, the mouth as a short line) faint, the nose itself in
 * the ink. The face is a sign drawn round the frame of every nose, closer in than a real face's, so the nose
 * fills the tile.
 *
 * @module     local_vravatar/icons
 * @copyright  2026 Adam Jenkins <adam@wisecat.net>
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import * as Face from 'vrroomruntime_builtin/live/avatarface-lazy';

/** The keys drawn as icons, with the drawer of each. */
const DRAWERS = {
    brows: (ctx, env) => Face.drawBrows(ctx, env),
    eyes: (ctx, env) => Face.drawEyes(ctx, env),
    nose: (ctx, env) => Face.drawNose(ctx, env),
    mouth: (ctx, env) => Face.drawMouth(ctx, env, 0),
};

/** Size of the drawing canvas (px): twice the first face canvas, so lines stay smooth. */
const WORK = 384;

/** Width of the face the drawers draw on (m): the first face canvas spans 0.15 m (avatarface). */
const FACE_SPAN = 0.15;

/** Where the drawers put the right eye from the head centre (m, avatarmodel's EYE_X). */
const EYE_X = 0.04;

/** How much bigger avatarmodel draws each feature than first drawn (its FEATURE). */
const FEATURE = Object.freeze({eye: 1.6, mouth: 1.4, nose: 1.5});

/** Ink of the icons (the house line colour) and the pale skin they are drawn on. */
const INK = '#212529';
const SKIN = '#f3eee8';

/**
 * Keys drawn in their place on a face, all as shares of the icon's side: the room round the key's frame (each
 * side; the frame's middle a little above the icon's), the cheeks' outline (half width, half height, middle's
 * height), the eye dots (across, down, radius) and the mouth line (down, half width).
 */
const CONTEXT = Object.freeze({
    nose: {room: 0.2, lift: 0.04, face: {rx: 0.47, ry: 0.62, y: 0.42}, eye: {x: 0.17, y: 0.12, r: 0.045},
        mouth: {y: 0.93, half: 0.14}},
});

/** The faint lines of a face drawn round a feature. */
const FAINT = '#adb5bd';

/** Room round a key's frame, as a share of its larger side. */
const PAD = 0.06;

/** Pixels at least this opaque count as drawn. */
const ALPHA = 24;

/**
 * Whether a key's tiles are drawn as icons here.
 *
 * @param {string} key Appearance key.
 * @returns {boolean}
 */
export const isIcon = (key) => Object.prototype.hasOwnProperty.call(DRAWERS, key) &&
    typeof Face.faceLayout === 'function';

/**
 * The look an icon draws: today's defaults with one choice, nothing else on the face, the brows in
 * the hair colour (the icon's ink).
 *
 * @param {string} key Appearance key.
 * @param {string} value Its value.
 * @returns {Object} Appearance.
 */
const iconLook = (key, value) => {
    const look = {eyes: 'dots', brows: 'none', nose: 'none', mouth: 'smile', eyecolor: 'classic', browcolor: 'hair',
        eyespace: 'normal', makeup: 'none', lips: 'none', cheeks: 'none', freckles: 'none', marks: 'none', lines: 'none',
        facelayout: 'balanced'};
    look[key] = value;
    return look;
};

/**
 * The FaceEnv (avatarface's contract) of an icon: the face drawn on the skin, centred on the canvas.
 *
 * @param {Object} look Appearance.
 * @returns {Object} FaceEnv.
 */
const iconEnv = (look) => {
    const layout = Face.faceLayout(look);
    const scale = WORK / FACE_SPAN;
    // The canvas's middle is the middle of the features (between the eyes and the mouth).
    const middle = (layout.eyeY + layout.mouthY) / 2;
    return {
        px: (x, y) => [WORK / 2 + x * scale, WORK / 2 - (y - middle) * scale],
        eye: {x: EYE_X, y: layout.eyeY},
        noseY: layout.noseY,
        mouthY: layout.mouthY,
        gaze: [0, 0],
        feature: FEATURE,
        drawn: true,
        inks: {light: '#ffffff', dark: INK, ink: INK},
        skin: SKIN,
        hair: INK,
        look: look,
        width: WORK,
        height: WORK,
    };
};

/**
 * Make a feature firm in the ink: its drawer's faint shading becomes ink, as opaque as it was drawn, more.
 *
 * @param {HTMLCanvasElement} feature The feature as its drawer drew it.
 * @returns {HTMLCanvasElement} The same canvas.
 */
const inked = (feature) => {
    const fctx = feature.getContext('2d');
    const image = fctx.getImageData(0, 0, WORK, WORK);
    const ink = [33, 37, 41];
    for (let i = 0; i < image.data.length; i += 4) {
        const alpha = image.data[i + 3];
        image.data[i] = ink[0];
        image.data[i + 1] = ink[1];
        image.data[i + 2] = ink[2];
        image.data[i + 3] = alpha < ALPHA ? 0 : Math.min(255, alpha * 2.5);
    }
    fctx.putImageData(image, 0, 0);
    return feature;
};

/**
 * Draw the faint middle of a face (CONTEXT) on an icon, for the feature to be drawn on.
 *
 * @param {CanvasRenderingContext2D} ctx Icon context.
 * @param {number} size Icon size (px).
 * @param {Object} context CONTEXT of the key.
 */
const drawFace = (ctx, size, context) => {
    ctx.strokeStyle = FAINT;
    ctx.fillStyle = FAINT;
    ctx.lineWidth = Math.max(1, size * 0.03);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.ellipse(size / 2, size * context.face.y, size * context.face.rx, size * context.face.ry, 0, 0, Math.PI * 2);
    ctx.stroke();
    [-1, 1].forEach((side) => {
        ctx.beginPath();
        ctx.arc(size * (0.5 + side * (0.5 - context.eye.x)), size * context.eye.y, size * context.eye.r, 0, Math.PI * 2);
        ctx.fill();
    });
    ctx.beginPath();
    ctx.moveTo(size * (0.5 - context.mouth.half), size * context.mouth.y);
    ctx.lineTo(size * (0.5 + context.mouth.half), size * context.mouth.y);
    ctx.stroke();
};

/**
 * Draw one value of a key on a new canvas.
 *
 * @param {string} key Appearance key.
 * @param {string} value Its value.
 * @returns {HTMLCanvasElement|null} The drawing, or null when the drawer does not know the value.
 */
const drawValue = (key, value) => {
    const canvas = document.createElement('canvas');
    canvas.width = WORK;
    canvas.height = WORK;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
        return null;
    }
    const look = iconLook(key, value);
    if (!DRAWERS[key](ctx, iconEnv(look))) {
        return null;
    }
    return CONTEXT[key] ? inked(canvas) : canvas;
};

/**
 * The box round what is drawn on a canvas.
 *
 * @param {HTMLCanvasElement} canvas The drawing.
 * @returns {Object|null} {x0, y0, x1, y1} (px) or null when nothing is drawn.
 */
const drawnBox = (canvas) => {
    const data = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data;
    let x0 = canvas.width;
    let y0 = canvas.height;
    let x1 = -1;
    let y1 = -1;
    for (let y = 0; y < canvas.height; y++) {
        for (let x = 0; x < canvas.width; x++) {
            if (data[(y * canvas.width + x) * 4 + 3] >= ALPHA) {
                x0 = Math.min(x0, x);
                x1 = Math.max(x1, x);
                y0 = Math.min(y0, y);
                y1 = Math.max(y1, y);
            }
        }
    }
    return x1 < 0 ? null : {x0, y0, x1: x1 + 1, y1: y1 + 1};
};

/**
 * A "none" icon: a dashed ring with a slash, in the ink.
 *
 * @param {CanvasRenderingContext2D} ctx Icon context.
 * @param {number} size Icon size (px).
 */
const drawNone = (ctx, size) => {
    ctx.strokeStyle = INK;
    ctx.lineWidth = size * 0.035;
    ctx.lineCap = 'round';
    ctx.globalAlpha = 0.55;
    ctx.setLineDash([size * 0.06, size * 0.06]);
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, size * 0.26, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.beginPath();
    ctx.moveTo(size * 0.34, size * 0.66);
    ctx.lineTo(size * 0.66, size * 0.34);
    ctx.stroke();
    ctx.globalAlpha = 1;
};

/**
 * Create the icon painter. Its frames and icons are kept for the page's life (they never depend on
 * the user's own design).
 *
 * @returns {Object} {draw(key, value, values, size)}
 */
export const createIcons = () => {
    const frames = {};
    const cache = {};

    /**
     * The frame of a key: the box round every value of it drawn, square, with room round it.
     *
     * @param {string} key Appearance key.
     * @param {string[]} values All the values of the key on the page.
     * @returns {Object|null} {x, y, side} (px of the drawing) or null.
     */
    const frameOf = (key, values) => {
        if (frames[key] !== undefined) {
            return frames[key];
        }
        let box = null;
        values.forEach((value) => {
            const canvas = drawValue(key, value);
            const b = canvas ? drawnBox(canvas) : null;
            if (b) {
                box = box ? {x0: Math.min(box.x0, b.x0), y0: Math.min(box.y0, b.y0), x1: Math.max(box.x1, b.x1),
                    y1: Math.max(box.y1, b.y1)} : b;
            }
        });
        if (!box) {
            frames[key] = null;
            return null;
        }
        const context = CONTEXT[key];
        const side = Math.max(box.x1 - box.x0, box.y1 - box.y0) * (1 + 2 * (context ? context.room : PAD));
        // A feature on a face sits a little high, leaving room for the mouth under it.
        const lift = context ? context.lift * side : 0;
        frames[key] = {x: (box.x0 + box.x1 - side) / 2, y: (box.y0 + box.y1 - side) / 2 + lift, side: side};
        return frames[key];
    };

    return {
        /**
         * The icon of one value of a key.
         *
         * @param {string} key Appearance key (isIcon()).
         * @param {string} value Its value.
         * @param {string[]} values All the values of the key on the page (for the shared frame).
         * @param {number} size Icon size (px, before the device pixel ratio).
         * @returns {string|null} A data: URL, or null when there is nothing to draw it with.
         */
        draw(key, value, values, size) {
            const ratio = Math.min(window.devicePixelRatio || 1, 2);
            const px = Math.round(size * ratio);
            const id = key + '/' + value + '/' + px;
            if (cache[id]) {
                return cache[id];
            }
            const out = document.createElement('canvas');
            out.width = px;
            out.height = px;
            const ctx = out.getContext('2d');
            if (!ctx) {
                return null;
            }
            const drawing = drawValue(key, value);
            const frame = frameOf(key, values);
            if (drawing && frame && drawnBox(drawing)) {
                if (CONTEXT[key]) {
                    drawFace(ctx, px, CONTEXT[key]);
                }
                ctx.imageSmoothingQuality = 'high';
                ctx.drawImage(drawing, frame.x, frame.y, frame.side, frame.side, 0, 0, px, px);
            } else {
                drawNone(ctx, px);
            }
            cache[id] = out.toDataURL('image/png');
            return cache[id];
        },
    };
};
