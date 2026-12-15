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
 * The designer's choices as rows for the keyboard and the mouse, and the choice said aloud.
 *
 * Each feature's tiles are one row that scrolls sideways (templates/designer.mustache, data-region="row").
 * Each tile is a real radio button, so Tab reaches the chosen tile of a row and the left and right arrow
 * keys step along it as on any form; the tile chosen scrolls into view. The up and down arrow keys move to
 * the row above or below, onto its chosen tile, without changing anything (in a grid of tiles that wraps,
 * such as the costumes, to the tile above or below). The row's buttons scroll it for a mouse, and its ends
 * fade where it has more (data-more: "on", "back" or "both"). Every new choice, by the keyboard or a click,
 * is said in a polite live region: "Eyebrows: Arched".
 *
 * @module     local_vravatar/tilegrid
 * @copyright  2026 Adam Jenkins <adam@wisecat.net>
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {getString} from 'core/str';

/** Selector of a tile's radio button (picture tiles and swatches). */
const TILE = 'input.local-vravatar-tile-input[type="radio"]';

/** Share of a row's width its buttons scroll it by. */
const PAGE = 0.8;

/**
 * Whether motion should be kept to a minimum.
 *
 * @returns {boolean}
 */
const still = () => window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Whether an element runs right to left (a right-to-left language): its row then scrolls from scrollLeft 0 down to
 * negative values, as Chrome and Firefox report it.
 *
 * @param {HTMLElement} el The element.
 * @returns {boolean}
 */
const isRtl = (el) => window.getComputedStyle(el).direction === 'rtl';

/**
 * Mark which ends of a row have more choices beyond them, and enable its buttons to match.
 *
 * @param {HTMLElement} row The row (data-region="row").
 */
const markMore = (row) => {
    const track = row.querySelector('[data-region="track"]');
    if (!track) {
        return;
    }
    // How far the row is scrolled from its start, in either direction.
    const from = isRtl(track) ? -track.scrollLeft : track.scrollLeft;
    const back = from > 2;
    const on = from + track.clientWidth < track.scrollWidth - 2;
    if (back && on) {
        row.dataset.more = 'both';
    } else if (back) {
        row.dataset.more = 'back';
    } else if (on) {
        row.dataset.more = 'on';
    } else {
        delete row.dataset.more;
    }
    row.querySelectorAll('[data-action="rowback"]').forEach((button) => {
        button.disabled = !back;
    });
    row.querySelectorAll('[data-action="rowon"]').forEach((button) => {
        button.disabled = !on;
    });
};

/**
 * Scroll a tile's row so the tile is in view: to the middle, or just enough.
 *
 * @param {HTMLInputElement} input The tile's radio button.
 * @param {boolean} middle Put it in the middle of the row.
 */
const reveal = (input, middle) => {
    const track = input.closest('[data-region="track"]');
    const tile = input.closest('.local-vravatar-tile');
    if (!track || !tile || !track.clientWidth) {
        return;
    }
    const left = tile.getBoundingClientRect().left - track.getBoundingClientRect().left + track.scrollLeft;
    const right = left + tile.offsetWidth;
    let to = null;
    if (middle) {
        to = left - (track.clientWidth - tile.offsetWidth) / 2;
    } else if (left < track.scrollLeft) {
        to = left - 8;
    } else if (right > track.scrollLeft + track.clientWidth) {
        to = right - track.clientWidth + 8;
    }
    if (to !== null) {
        track.scrollTo({left: Math.max(0, to), behavior: middle || still() ? 'auto' : 'smooth'});
    }
};

/**
 * The row above or below a row, among the rows shown, and the tile to go to in it: its chosen one, else its first.
 *
 * @param {HTMLFormElement} form The designer form.
 * @param {HTMLElement} row The row the focus is in.
 * @param {number} way -1 up, +1 down.
 * @returns {HTMLInputElement|null}
 */
const rowAcross = (form, row, way) => {
    const rows = Array.from(form.querySelectorAll('[data-region="row"]')).filter((r) => r.offsetParent !== null);
    const next = rows[rows.indexOf(row) + way];
    if (!next) {
        return null;
    }
    const tiles = Array.from(next.querySelectorAll(TILE));
    return tiles.find((input) => input.checked) || tiles[0] || null;
};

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
        const way = e.key === 'ArrowUp' ? -1 : 1;
        const row = from.closest('[data-region="row"]');
        if (row) {
            // To the row above or below, onto what is chosen there: moving between features changes nothing.
            const to = rowAcross(form, row, way);
            if (to) {
                to.focus({preventScroll: true});
                to.closest('.local-vravatar-tile').scrollIntoView({block: 'nearest', behavior: still() ? 'auto' : 'smooth'});
                reveal(to, false);
            }
            return;
        }
        const to = tileAcross(shownInGroup(form, from.name), from, way);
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
    // The rows: each opens on its chosen tile when it is first shown, and marks its ends as it scrolls or resizes.
    form.querySelectorAll('[data-region="row"]').forEach((row) => {
        const track = row.querySelector('[data-region="track"]');
        if (!track) {
            return;
        }
        let shown = false;
        track.addEventListener('scroll', () => markMore(row), {passive: true});
        const sized = () => {
            if (!shown && track.clientWidth) {
                shown = true;
                const chosen = Array.from(track.querySelectorAll(TILE)).find((input) => input.checked);
                if (chosen) {
                    reveal(chosen, true);
                }
            }
            markMore(row);
        };
        if (typeof ResizeObserver === 'function') {
            new ResizeObserver(sized).observe(track);
        }
        sized();
        row.addEventListener('click', (e) => {
            const button = e.target.closest('[data-action="rowback"], [data-action="rowon"]');
            if (!button) {
                return;
            }
            e.preventDefault();
            // Towards the row's end (its left in a right-to-left language) or its start.
            const sign = (button.dataset.action === 'rowon' ? 1 : -1) * (isRtl(track) ? -1 : 1);
            track.scrollBy({left: sign * track.clientWidth * PAGE, behavior: still() ? 'auto' : 'smooth'});
        });
    });
    // The tile chosen comes into view in its row (the left and right keys, a click near an end, a random look).
    form.addEventListener('change', (e) => {
        const input = e.target;
        if (input instanceof HTMLInputElement && input.matches(TILE) && input.checked) {
            reveal(input, false);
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
