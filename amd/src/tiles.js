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
 * Pictures for the designer's tiles, drawn by VR room's own avatar builder.
 *
 * One small offscreen renderer draws the user's own avatar with one choice changed (a hairstyle, a
 * nose, a body shape ...) and frames the part that choice changes: the head for a hairstyle or a hat,
 * the face without its hair for what is on the face (eyes, a nose, a beard), the whole avatar for a
 * body choice or a preset. Each picture becomes a plain image in its tile. A
 * picture is drawn again only when the rest of the avatar changed since (a new hair colour redraws
 * the hairstyles, not the noses), and the tab in view is drawn first, one picture at a time between
 * frames, so the page stays responsive.
 *
 * Some keys get a plainer picture that shows the choice's shape alone: the face's drawn features
 * (brows, eyes, a nose, a mouth) as icons drawn by the face module (local_vravatar/icons), and the
 * head's shape, the hairstyles and the ears as outlines of the real meshes, drawn flat with an ink edge.
 *
 * The pictures are decoration (their tiles are labelled by name), so when the builder or WebGL is
 * missing the tiles simply show their names.
 *
 * @module     local_vravatar/tiles
 * @copyright  2026 Adam Jenkins <adam@wisecat.net>
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import * as THREE from 'vrroomruntime_builtin/three-lazy';
import * as AvatarModel from 'vrroomruntime_builtin/live/avatarmodel-lazy';
import * as Wardrobe from 'vrroomruntime_builtin/live/avatarwardrobe-lazy';
import Log from 'core/log';
import {createIcons, isIcon} from 'local_vravatar/icons';

/** Size of a picture (px, before the device pixel ratio). */
const SIZE = 112;

/** Size of a ready-made look's picture (px). */
const LOOKSIZE = 144;

/** Field of view of the picture camera (degrees). */
const FOV = 26;

/** The keys a tile picture never shows: models need loading, the picture is the user's own. */
const NEUTRAL = {outfit: 'none', picture: false};

/**
 * What a picture shows of a design: a costume made in code is kept (it needs no model), a costume
 * model and the profile picture are not.
 *
 * @param {Object} design The design.
 * @returns {Object} A new design.
 */
const neutral = (design) => {
    const shown = Object.assign({}, design, NEUTRAL);
    if (Array.isArray(Wardrobe.COSTUMES) && Wardrobe.COSTUMES.indexOf(design.outfit) >= 0) {
        shown.outfit = design.outfit;
    }
    return shown;
};

/**
 * Outline pictures (data-render "headline", "hairline", "earline"): the real meshes drawn flat, as filled shapes
 * with an ink edge in the house line colour. Each has a frame round the head (m: the box's half width and its
 * middle's height from the head's centre, or from the ears' middle for an ear) and a view: the camera's turn from
 * the front (degrees).
 * - A head's shape is the face alone, without the neck, filling the frame from the forehead to the chin, on a
 *   faint grid of "grid" m squares, so its width against its length reads, and a wide head shows more squares.
 * - A hairstyle is drawn in one frame for all, so the styles compare at one scale.
 * - An ear is seen from the side, with its rim (a line round the back and top, open to the face) and its darker
 *   bowl, against the side of the head; an ear that
 *   stands away from the head (its own width over its depth more than "stands") is seen from the front instead,
 *   beside the head.
 */
const OUTLINES = Object.freeze({
    headline: {fit: 0.04, turn: 0, grid: 0.02},
    hairline: {half: 0.24, middle: -0.07, turn: 0},
    earline: {half: 0.07, middle: 0, turn: 90, ear: true, stands: 1},
});

/** The ear's rim (its helix) as a share of the ear's width: the inner line is drawn this far in from the edge. */
const EAR_RIM = 0.2;

/** Colours of the outline pictures: the house ink, the pale skin, the hair's fill, the ear's fill. */
const LINE = Object.freeze({ink: [33, 37, 41], skin: [243, 238, 232], hair: [108, 117, 125], ear: [222, 226, 230],
    faint: [173, 181, 189], grid: [206, 212, 218], gridin: [222, 208, 192], bowl: [196, 202, 209],
    crease: [73, 80, 87]});

/** Render layers the outline pictures use to draw only part of the avatar (three.js layers 0-31). */
const LAYER_HEAD = 21;
const LAYER_PART = 22;

/** The parts of the head a "features" picture frames: the face and the jaw, without the hair. */
const FEATURE_PARTS = ['skull', 'facescreen', 'nose', 'beardface', 'beardlower'];

/** The keys whose tiles are drawn without eyewear: what they change is round the eyes. */
const EYE_KEYS = ['eyes', 'eyecolor', 'eyespace', 'brows', 'browcolor', 'makeup', 'lines'];

/**
 * The design a tile shows: the user's design with the tile's own choice, without what would hide
 * that choice (a hat hides the hair and the brows, so only the hat tiles wear one).
 *
 * @param {Object} design The user's current design.
 * @param {string} key The tile's key.
 * @param {string} value The tile's value ("1" for a checkbox).
 * @returns {Object} The design to draw.
 */
const tileDesign = (design, key, value) => {
    const shown = neutral(design);
    if (key !== 'hat') {
        shown.hat = 'none';
    } else if (Array.isArray(AvatarModel.MODEL_HATS) && AvatarModel.MODEL_HATS.indexOf(value) >= 0) {
        shown.hat = 'none';
    }
    // Glasses (sunglasses above all) would hide the choices round the eyes.
    if (EYE_KEYS.indexOf(key) >= 0) {
        shown.eyewear = 'none';
    }
    // Anklets show on bare ankles: shorts for the picture. Earrings and a flower behind the ear show
    // on short hair with no hat.
    if (key === 'ankleleft' || key === 'ankleright') {
        shown.outfit = 'summer';
    }
    if (key === 'earrings' || key === 'hairflower') {
        shown.hair = 'short';
        shown.ears = true;
    }
    // Ear shapes show only with the ears on, and not under hair that covers them.
    if (key === 'earshape') {
        shown.ears = true;
        if (typeof AvatarModel.hairCoversEars === 'function' && AvatarModel.hairCoversEars(shown.hair)) {
            shown.hair = 'short';
        }
    }
    shown[key] = value === '1' ? true : value;
    if (typeof shown.eyewear === 'string') {
        shown.glasses = shown.eyewear !== 'none';
    }
    return shown;
};

/**
 * The part of the design a tile depends on: everything but its own key (and what it never shows).
 *
 * @param {Object} design The user's current design.
 * @param {string} key The tile's key.
 * @returns {string} A signature: equal signatures give the same picture.
 */
const signature = (design, key) => {
    const rest = tileDesign(design, key, '');
    delete rest[key];
    return JSON.stringify(rest);
};

/**
 * A box round the parts of an object that are drawn (hidden parts and the name tag do not count).
 *
 * @param {Object} object THREE.Object3D, world matrices up to date.
 * @returns {Object} THREE.Box3
 */
const visibleBox = (object) => {
    const box = new THREE.Box3();
    const part = new THREE.Box3();
    const visit = (node) => {
        if (!node.visible || node.name === 'label' || node.name === 'ring') {
            return;
        }
        const geometry = node.geometry;
        if (geometry && (node.isMesh || node.isLine || node.isPoints)) {
            if (!geometry.boundingBox) {
                geometry.computeBoundingBox();
            }
            part.copy(geometry.boundingBox).applyMatrix4(node.matrixWorld);
            box.union(part);
        }
        node.children.forEach(visit);
    };
    visit(object);
    return box;
};

/**
 * Create the tile painter.
 *
 * @param {Object} config Page config ({seed}).
 * @returns {Object|null} {paint(design, elements), presets(design, buttons)} or null when it cannot draw.
 */
export const createTiles = (config) => {
    if (typeof AvatarModel.createAvatar !== 'function') {
        return null;
    }
    const canvas = document.createElement('canvas');
    let renderer;
    try {
        renderer = new THREE.WebGLRenderer({canvas, antialias: true, alpha: true, preserveDrawingBuffer: true});
    } catch (e) {
        Log.debug('local_vravatar: no WebGL for the tile pictures: ' + e);
        return null;
    }
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(ratio);
    renderer.setSize(SIZE, SIZE, false);
    if ('outputColorSpace' in renderer && THREE.SRGBColorSpace) {
        renderer.outputColorSpace = THREE.SRGBColorSpace;
    }
    const scene = new THREE.Scene();
    scene.add(new THREE.HemisphereLight(0xffffff, 0xe6dccf, 1.15));
    const key = new THREE.DirectionalLight(0xfff8f0, 1.6);
    key.position.set(0.8, 3.4, -2.6);
    scene.add(key);
    const fill = new THREE.DirectionalLight(0xffffff, 0.6);
    fill.position.set(-2.6, 1.8, -1.2);
    scene.add(fill);
    const camera = new THREE.PerspectiveCamera(FOV, 1, 0.05, 50);
    let avatar = null;
    const icons = createIcons();

    /**
     * The values of a key that have icon tiles on the page (one frame for them all).
     *
     * @param {string} key Appearance key.
     * @returns {string[]}
     */
    const iconValues = (key) => Array.from(document.querySelectorAll('[data-render="icon"]'))
        .filter((holder) => holder.dataset.key === key).map((holder) => holder.dataset.value);

    let drawsize = SIZE;

    /**
     * Put the design on the one avatar the tiles share, standing, with the name tag and the ring hidden.
     *
     * @param {Object} design The design.
     * @param {string} framing The tile's framing ("whole" shows the hands by the hips).
     */
    const dress = (design, framing) => {
        if (!avatar) {
            avatar = AvatarModel.createAvatar(THREE, design, {name: '', pictureurl: '', seed: config.seed, assets: {}});
            scene.add(avatar.group);
        } else {
            avatar.setAppearance(design, '', {});
        }
        // Hands only in the whole view, by the hips, so the hand styles show on presets.
        const h = AvatarModel.STANDING_HEAD_HEIGHT || 1.6;
        if (typeof avatar.setPose === 'function') {
            avatar.setPose(framing === 'whole' ?
                {h: [0, h, 0, 0, 0, 0, 1], l: [0.3, h - 0.72, -0.05, 0, 0, 0, 1], r: [-0.3, h - 0.72, -0.05, 0, 0, 0, 1]} :
                {h: [0, h, 0, 0, 0, 0, 1], l: null, r: null}, framing === 'whole' ? 'vr' : '3d');
        }
        const label = avatar.group.getObjectByName('label');
        if (label) {
            label.visible = false;
        }
        const ring = avatar.group.getObjectByName('ring');
        if (ring) {
            ring.visible = false;
        }
    };

    /**
     * Draw a wrist, an ankle or an ear close up, if the tile is one.
     *
     * @param {string} framing The tile's framing.
     * @param {Object|null} head The avatar's head.
     * @returns {string|null} The picture's data URL, or null for any other framing.
     */
    const closeUp = (framing, head) => {
        // A wrist or an ankle close up: around that joint.
        const joint = {wristleft: 'leftcuff', wristright: 'rightcuff', ankleleft: 'leftankle', ankleright: 'rightankle'}[framing];
        if (joint) {
            const part = avatar.group.getObjectByName(joint);
            if (part) {
                const at = part.getWorldPosition(new THREE.Vector3());
                const near = framing.startsWith('ankle') ? [0.03, 0.09] : [0.06, 0.05];
                camera.position.set(at.x - 0.05, at.y + near[1], at.z - 0.36);
                camera.lookAt(at.x, at.y - near[0], at.z);
                renderer.render(scene, camera);
                return canvas.toDataURL('image/png');
            }
        }
        // An ear close up, from the side the earring (one ear: -X) or the flower (+X) is on.
        if ((framing === 'earring' || framing === 'flower') && head) {
            const at = head.getWorldPosition(new THREE.Vector3());
            const side = framing === 'earring' ? -1 : 1;
            camera.position.set(at.x + side * 0.42, at.y + 0.02, at.z - 0.2);
            camera.lookAt(at.x + side * 0.08, at.y - 0.02, at.z);
            renderer.render(scene, camera);
            return canvas.toDataURL('image/png');
        }
        return null;
    };

    const mask = document.createElement('canvas');
    const flat = new THREE.MeshBasicMaterial({color: 0xffffff, side: THREE.DoubleSide});

    /**
     * Put every mesh under the objects of some names on a render layer (and only those).
     *
     * @param {string[]} names Object names (every object of each name).
     * @param {number} layer The layer.
     */
    const onLayer = (names, layer) => {
        avatar.group.traverse((node) => node.layers.disable(layer));
        avatar.group.traverse((node) => {
            if (names.indexOf(node.name) >= 0) {
                node.traverse((inner) => inner.layers.enable(layer));
            }
        });
    };

    /**
     * Render one layer flat and read which pixels it covers.
     *
     * @param {number} layer The layer.
     * @param {number} px Picture size (device px).
     * @returns {Uint8Array} 1 where the layer is drawn, per pixel.
     */
    const coverage = (layer, px) => {
        camera.layers.set(layer);
        scene.overrideMaterial = flat;
        const clear = renderer.getClearAlpha();
        renderer.setClearAlpha(0);
        renderer.render(scene, camera);
        renderer.setClearAlpha(clear);
        scene.overrideMaterial = null;
        camera.layers.set(0);
        mask.width = px;
        mask.height = px;
        const ctx = mask.getContext('2d', {willReadFrequently: true});
        ctx.clearRect(0, 0, px, px);
        ctx.drawImage(canvas, 0, 0, px, px);
        const data = ctx.getImageData(0, 0, px, px).data;
        const out = new Uint8Array(px * px);
        for (let i = 0; i < out.length; i++) {
            out[i] = data[i * 4 + 3] > 127 ? 1 : 0;
        }
        return out;
    };

    /**
     * Paint an ear seen from the side: its rim and bowl (the inside, darker), an ink line between them round the
     * back and top of the ear (open to the face, as an ear's helix is), and an ink edge round it.
     *
     * @param {ImageData} image The picture.
     * @param {Uint8Array} cover coverage() of the ear.
     * @param {number} forward Which way the face is in the picture: -1 left, 1 right, 0 towards the viewer.
     * @param {number} width Edge width (px).
     */
    const paintEar = (image, cover, forward, width) => {
        const px = image.width;
        let x0 = px;
        let x1 = -1;
        let y0 = px;
        let y1 = -1;
        cover.forEach((c, i) => {
            if (c) {
                const x = i % px;
                const y = (i - x) / px;
                x0 = Math.min(x0, x);
                x1 = Math.max(x1, x);
                y0 = Math.min(y0, y);
                y1 = Math.max(y1, y);
            }
        });
        if (x1 < 0 || !forward) {
            paintArea(image, cover, LINE.ear, LINE.ink, width);
            return;
        }
        const rim = Math.max(2, Math.round((x1 - x0) * EAR_RIM));
        const centre = (x0 + x1) / 2;
        const line = Math.max(1, width * 0.75);
        // How far each pixel is from the outside, up to the rim (px).
        const depth = (x, y) => {
            let best = rim + 1;
            for (let dy = -rim; dy <= rim; dy++) {
                for (let dx = -rim; dx <= rim; dx++) {
                    const d = Math.sqrt(dx * dx + dy * dy);
                    const u = x + dx;
                    const v = y + dy;
                    if (d < best && (u < 0 || v < 0 || u >= px || v >= px || !cover[v * px + u])) {
                        best = d;
                    }
                }
            }
            return best;
        };
        paintArea(image, cover, (i) => {
            const x = i % px;
            const y = (i - x) / px;
            const d = depth(x, y);
            // The rim runs round the back and top: not on the face's side of the ear's lower two thirds.
            const front = (x - centre) * forward > 0 && y > y0 + (y1 - y0) * 0.35;
            if (d >= rim - line && d < rim && !front) {
                return LINE.crease;
            }
            return d >= rim ? LINE.bowl : LINE.ear;
        }, LINE.ink, width);
    };

    /**
     * Paint a covered area into an image: its fill, and its edge (pixels within width of the outside) in a line colour.
     *
     * @param {ImageData} image The picture.
     * @param {Uint8Array} cover coverage().
     * @param {number[]|Function} fill RGB of the inside, or a function of the pixel's index giving it (null: none).
     * @param {number[]} line RGB of the edge.
     * @param {number} width Edge width (px).
     */
    const paintArea = (image, cover, fill, line, width) => {
        const px = image.width;
        const r = Math.max(1, Math.round(width));
        const put = (i, rgb) => {
            image.data[i * 4] = rgb[0];
            image.data[i * 4 + 1] = rgb[1];
            image.data[i * 4 + 2] = rgb[2];
            image.data[i * 4 + 3] = 255;
        };
        for (let y = 0; y < px; y++) {
            for (let x = 0; x < px; x++) {
                const i = y * px + x;
                if (!cover[i]) {
                    continue;
                }
                let edge = false;
                for (let dy = -r; dy <= r && !edge; dy++) {
                    for (let dx = -r; dx <= r && !edge; dx++) {
                        const u = x + dx;
                        const v = y + dy;
                        // The picture's own edge is not the shape's: a shape cut by the frame has no line there.
                        edge = dx * dx + dy * dy <= r * r && u >= 0 && v >= 0 && u < px && v < px && !cover[v * px + u];
                    }
                }
                if (edge) {
                    put(i, line);
                } else if (fill) {
                    put(i, typeof fill === 'function' ? fill(i) : fill);
                }
            }
        }
    };

    /**
     * An outline picture of the head's shape, a hairstyle or an ear (OUTLINES).
     *
     * @param {Object} design The design (dressed already).
     * @param {string} framing "headline", "hairline" or "earline".
     * @param {number} size Picture size (px).
     * @returns {string|null} A data: URL, or null when the avatar has no head to draw.
     */
    const outline = (design, framing, size) => {
        const view = OUTLINES[framing];
        const head = avatar.group.getObjectByName('head');
        const skull = avatar.group.getObjectByName('skull');
        if (!head || !head.visible) {
            return null;
        }
        const at = head.getWorldPosition(new THREE.Vector3());
        let half = view.half;
        let middle = at.y + (view.middle || 0);
        let turn = view.turn;
        let across = at.x;
        if (view.fit) {
            // The face from the forehead to the chin, filling the frame.
            if (!skull) {
                return null;
            }
            const box = visibleBox(skull);
            if (box.isEmpty()) {
                return null;
            }
            const extent = box.getSize(new THREE.Vector3());
            half = Math.max(extent.x, extent.y) / 2 + view.fit / 2;
            middle = (box.min.y + box.max.y) / 2;
            across = (box.min.x + box.max.x) / 2;
        }
        let stands = false;
        if (view.ear) {
            // Close up on the ear on the avatar's left (+x, where a single earring is not).
            const ear = new THREE.Box3();
            const point = new THREE.Vector3();
            avatar.group.traverse((node) => {
                if (node.name !== 'ears' && !(node.parent && node.parent.name === 'ears')) {
                    return;
                }
                const position = node.geometry && node.geometry.attributes && node.geometry.attributes.position;
                if (!node.visible || !position) {
                    return;
                }
                for (let i = 0; i < position.count; i++) {
                    point.fromBufferAttribute(position, i).applyMatrix4(node.matrixWorld);
                    if (point.x > at.x) {
                        ear.expandByPoint(point);
                    }
                }
            });
            if (ear.isEmpty()) {
                return null;
            }
            const extent = ear.getSize(new THREE.Vector3());
            stands = extent.x > extent.z * view.stands;
            middle = (ear.min.y + ear.max.y) / 2;
            at.z = (ear.min.z + ear.max.z) / 2;
            if (stands) {
                // From the front, the side of the head at the middle and the ear standing out of it.
                turn = 0;
                across = ear.min.x;
            }
        }
        const distance = half / Math.tan(THREE.MathUtils.degToRad(FOV / 2));
        const angle = THREE.MathUtils.degToRad(turn);
        // The avatar faces -z; a turn of 90 looks at its left side (+x).
        camera.position.set(across + Math.sin(angle) * distance, middle, at.z - Math.cos(angle) * distance);
        camera.lookAt(across, middle, at.z);
        camera.updateMatrixWorld();
        const ratio = renderer.getPixelRatio();
        const px = Math.round(size * ratio);
        const width = 1.6 * ratio * size / SIZE;
        const ctx = mask.getContext('2d', {willReadFrequently: true});
        if (framing === 'headline') {
            // The face alone (no neck, no ears), on a grid of fixed squares through the head's centre.
            onLayer(['skull'], LAYER_HEAD);
            const cover = coverage(LAYER_HEAD, px);
            const image = ctx.createImageData(px, px);
            const permetre = px / (2 * half);
            const ox = px / 2 + (at.x - across) * permetre;
            const oy = px / 2 - (at.y - middle) * permetre;
            const cell = view.grid * permetre;
            const line = Math.max(1, ratio * 0.75);
            const ongrid = (i) => {
                const x = i % px;
                const y = (i - x) / px;
                const gx = ((x - ox) % cell + cell) % cell;
                const gy = ((y - oy) % cell + cell) % cell;
                return gx < line || gy < line;
            };
            for (let i = 0; i < px * px; i++) {
                if (!cover[i] && ongrid(i)) {
                    image.data.set([...LINE.grid, 255], i * 4);
                }
            }
            paintArea(image, cover, (i) => (ongrid(i) ? LINE.gridin : LINE.skin), LINE.ink, width);
            ctx.putImageData(image, 0, 0);
            return mask.toDataURL('image/png');
        }
        // The head (skull, nose, neck; the ears too for a hairstyle) faint, and the part the tile is about.
        onLayer(framing === 'earline' ? ['skull', 'nose', 'neck'] : ['skull', 'ears', 'nose', 'neck'], LAYER_HEAD);
        onLayer(framing === 'hairline' ? ['hair'] : ['ears'], LAYER_PART);
        const headcover = coverage(LAYER_HEAD, px);
        const image = ctx.createImageData(px, px);
        paintArea(image, headcover, LINE.skin, LINE.faint, width * 0.8);
        if (framing === 'earline') {
            // Which side of the picture the face is on: a point in front of the ear, projected.
            let forward = 0;
            if (!stands) {
                const ahead = new THREE.Vector3(across, middle, at.z - 0.1).project(camera);
                forward = ahead.x < 0 ? -1 : 1;
            }
            paintEar(image, coverage(LAYER_PART, px), forward, width);
        } else {
            paintArea(image, coverage(LAYER_PART, px), LINE.hair, LINE.ink, width);
        }
        ctx.putImageData(image, 0, 0);
        return mask.toDataURL('image/png');
    };

    /**
     * Draw one design and give it back as an image address.
     *
     * @param {Object} design The design.
     * @param {string} framing "headline", "hairline" or "earline" (an outline picture, OUTLINES), "face" (the head),
     *     "features" (the face and the jaw), "bust" (head and shoulders) or
     *     "whole".
     * @param {number} size Picture size (px).
     * @returns {string} A data: URL.
     */
    const draw = (design, framing, size = SIZE) => {
        if (size !== drawsize) {
            renderer.setSize(size, size, false);
            drawsize = size;
        }
        dress(design, OUTLINES[framing] ? 'face' : framing);
        avatar.group.updateMatrixWorld(true);
        if (OUTLINES[framing]) {
            const drawn = outline(design, framing, size);
            if (drawn) {
                return drawn;
            }
        }
        const head = avatar.group.getObjectByName('head');
        const near = closeUp(framing, head);
        if (near) {
            return near;
        }
        const closeup = framing !== 'whole' && head && head.visible;
        const box = closeup ? visibleBox(head) : visibleBox(avatar.group);
        if (framing === 'features' && closeup) {
            // The face and the jaw, with what is on them, without the hair round them.
            const face = new THREE.Box3();
            FEATURE_PARTS.forEach((name) => {
                const part = avatar.group.getObjectByName(name);
                if (part) {
                    face.union(visibleBox(part));
                }
            });
            if (!face.isEmpty()) {
                box.copy(face);
            }
        }
        if (framing === 'bust' && !box.isEmpty()) {
            // Down to the chest.
            box.min.y -= 0.42;
            box.max.y += 0.03;
        }
        if (!box.isEmpty()) {
            const middle = (box.min.y + box.max.y) / 2;
            const size = box.getSize(new THREE.Vector3());
            const extent = Math.max(size.y, 2 * Math.max(Math.abs(box.min.x), Math.abs(box.max.x))) * 1.12;
            const distance = (extent / 2) / Math.tan(THREE.MathUtils.degToRad(FOV / 2)) + size.z / 2;
            // A little from the side and above, so shapes read as 3D.
            camera.position.set(-distance * 0.28, middle + extent * 0.08, -distance * 0.96);
            camera.lookAt(0, middle, 0);
        }
        renderer.render(scene, camera);
        return canvas.toDataURL('image/png');
    };

    /**
     * Put a picture into a tile.
     *
     * @param {HTMLElement} holder The tile's picture holder.
     * @param {string} url The picture.
     * @param {number} size Its size (px).
     */
    const show = (holder, url, size = SIZE) => {
        let img = holder.querySelector('img');
        if (!img) {
            img = document.createElement('img');
            img.alt = '';
            img.width = size;
            img.height = size;
            holder.appendChild(img);
        }
        img.src = url;
    };

    let queue = [];
    let running = false;
    // No pictures drawn until then (ms, performance.now()): the preview plays a move meanwhile.
    let pauseduntil = 0;
    const run = () => {
        if (running) {
            return;
        }
        running = true;
        const step = () => {
            if (performance.now() < pauseduntil) {
                window.setTimeout(step, 100);
                return;
            }
            const job = queue.shift();
            if (!job) {
                running = false;
                return;
            }
            try {
                job();
            } catch (e) {
                Log.debug('local_vravatar: tile picture: ' + e);
            }
            window.setTimeout(step, 0);
        };
        window.requestAnimationFrame(step);
    };

    return {
        /**
         * Draw no pictures for a while (the preview plays a move and needs the frames).
         *
         * @param {number} ms How long.
         */
        pause(ms) {
            pauseduntil = Math.max(pauseduntil, performance.now() + (Number(ms) || 0));
        },

        /**
         * Draw the pictures of some tiles that are out of date, in order.
         *
         * @param {Object} design The user's current design.
         * @param {HTMLElement[]} holders Picture holders (data-render, data-key, data-value).
         * @param {boolean} first Whether these go before the pictures already waiting.
         */
        paint(design, holders, first) {
            const jobs = [];
            holders.forEach((holder) => {
                // An icon never depends on the rest of the design: drawn once.
                const icon = holder.dataset.render === 'icon' && isIcon(holder.dataset.key);
                const sig = icon ? 'icon' : signature(design, holder.dataset.key);
                if (holder.dataset.sig === sig || holder.dataset.want === sig) {
                    return;
                }
                // A later change supersedes a picture still waiting.
                holder.dataset.want = sig;
                jobs.push(() => {
                    if (holder.dataset.want !== sig) {
                        return;
                    }
                    const url = icon ? icons.draw(holder.dataset.key, holder.dataset.value, iconValues(holder.dataset.key), SIZE) :
                        draw(tileDesign(design, holder.dataset.key, holder.dataset.value), holder.dataset.render);
                    if (url) {
                        show(holder, url);
                    }
                    holder.dataset.sig = sig;
                });
            });
            queue = first ? jobs.concat(queue) : queue.concat(jobs);
            run();
        },

        /**
         * Draw the presets, each on the user's own avatar (their skin tone kept).
         *
         * @param {Object} design The user's current design.
         * @param {Array} presets List of [holder, preset keys].
         */
        presets(design, presets) {
            presets.forEach(([holder, keys]) => {
                queue.push(() => {
                    const shown = neutral(Object.assign({}, design, keys));
                    show(holder, draw(shown, 'bust', LOOKSIZE), LOOKSIZE);
                });
            });
            run();
        },
    };
};
