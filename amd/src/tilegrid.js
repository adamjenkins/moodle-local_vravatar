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
 * The designer's tiles as a grid for the keyboard, and the choice said aloud.
 *
 * Each tile is a real radio button, so Tab reaches the chosen tile of a group and the left and right
 * arrow keys step through the group as on any form. Here the up and down arrow keys move to the tile
 * above or below (the nearest one in the row, across the group's headed parts), and every new choice,
 * by the keyboard or a click, is said in a polite live region: "Eyebrows: Arched".
 *
 * @module     local_vravatar/tilegrid
 * @copyright  2026 Adam Jenkins <adam@wisecat.net>
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {getString} from 'core/str';

/** Selector of a tile's radio button (picture tiles and swatches). */
const TILE = 'input.local-vravatar-tile-input[type="radio"]';

/**
 * The radio buttons of a group that are shown, in page order.
 *
 * @param {HTMLFormElement} form The designer form.
 * @param {string} name The group's name.
 * @returns {HTMLInputElement[]}
 */
const shownInGroup = (form, name) => Array.from(form.querySelectorAll(TILE))
    .filter((input) => input.name === name && input.offsetParent !== null);

/**
 * The tile in the row above or below a tile: of the tiles in the nearest row that way, the one whose
 * middle is nearest across.
 *
 * @param {HTMLInputElement[]} tiles The group's tiles.
 * @param {HTMLInputElement} from The tile the focus is on.
 * @param {number} way -1 up, +1 down.
 * @returns {HTMLInputElement|null}
 */
export const tileAcross = (tiles, from, way) => {
    const box = (input) => input.getBoundingClientRect();
    const here = box(from);
    const middle = here.left + here.width / 2;
    const rows = tiles.filter((input) => input !== from)
        .map((input) => ({input, rect: box(input)}))
        .filter(({rect}) => (way < 0 ? rect.bottom <= here.top + 1 : rect.top >= here.bottom - 1));
    if (!rows.length) {
        return null;
    }
    // The nearest row that way (tiles of one row share their top, within a pixel or two).
    const nearest = rows.reduce((best, item) => (way < 0 ? Math.max(best, item.rect.top) : Math.min(best, item.rect.top)),
        way < 0 ? -Infinity : Infinity);
    const row = rows.filter(({rect}) => Math.abs(rect.top - nearest) < 4);
    row.sort((a, b) => Math.abs(a.rect.left + a.rect.width / 2 - middle) - Math.abs(b.rect.left + b.rect.width / 2 - middle));
    return row[0].input;
};

/**
 * The words naming a tile's choice: its group's legend and its own name.
 *
 * @param {HTMLInputElement} input A tile's radio button.
 * @returns {{what: string, choice: string}|null}
 */
const describe = (input) => {
    const fieldset = input.closest('fieldset');
    const legend = fieldset ? fieldset.querySelector('legend') : null;
    const label = input.labels && input.labels[0];
    const name = label ? label.querySelector('.local-vravatar-tile-name') : null;
    const choice = (name || label || {}).textContent;
    if (!legend || !choice) {
        return null;
    }
    return {what: legend.textContent.trim(), choice: choice.trim()};
};

/**
 * Set up the grid keys and the spoken choice.
 *
 * @param {HTMLFormElement} form The designer form.
 * @param {HTMLElement|null} region The live region the choice is said in.
 */
export const setupTileGrid = (form, region) => {
    form.addEventListener('keydown', (e) => {
        if ((e.key !== 'ArrowUp' && e.key !== 'ArrowDown') || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) {
            return;
        }
        const from = e.target;
        if (!(from instanceof HTMLInputElement) || !from.matches(TILE)) {
            return;
        }
        e.preventDefault();
        const to = tileAcross(shownInGroup(form, from.name), from, e.key === 'ArrowUp' ? -1 : 1);
        if (!to) {
            return;
        }
        // As the left and right keys do: the tile reached is chosen.
        to.focus();
        if (!to.checked) {
            to.checked = true;
            to.dispatchEvent(new Event('input', {bubbles: true}));
            to.dispatchEvent(new Event('change', {bubbles: true}));
        }
    });
    if (!region) {
        return;
    }
    let said = 0;
    form.addEventListener('change', (e) => {
        const input = e.target;
        if (!(input instanceof HTMLInputElement) || !input.matches(TILE) || !input.checked) {
            return;
        }
        const words = describe(input);
        if (!words) {
            return;
        }
        const turn = ++said;
        getString('announcechoice', 'local_vravatar', words).then((text) => {
            if (turn === said) {
                region.textContent = text;
            }
            return text;
        }).catch(() => null);
    });
};
