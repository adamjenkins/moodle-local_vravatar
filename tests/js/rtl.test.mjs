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
 * The designer's rows and part tabs in a right-to-left language: the faded ends, the row buttons and the tab keys
 * follow the page's direction (tilegrid.js, tabs.js). Driven through setupTileGrid() and setupTabs() on a small
 * stand-in DOM.
 *
 * @copyright  2026 Adam Jenkins <adam@wisecat.net>
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {test} from 'node:test';
import assert from 'node:assert/strict';
import {setupTileGrid} from 'local_vravatar/tilegrid';
import {setupTabs} from 'local_vravatar/tabs';

/** Elements whose direction is right-to-left, as getComputedStyle() reads them. */
const rtl = new WeakSet();
globalThis.window = {
    getComputedStyle: (el) => ({direction: rtl.has(el) ? 'rtl' : 'ltr'}),
    matchMedia: () => ({matches: true}),
};
globalThis.getComputedStyle = globalThis.window.getComputedStyle;

/**
 * A stand-in element with listeners.
 *
 * @param {Object} props Properties.
 * @returns {Object}
 */
const element = (props = {}) => {
    const listeners = {};
    return Object.assign({
        listeners,
        dataset: {},
        addEventListener: (type, fn) => {
            (listeners[type] = listeners[type] || []).push(fn);
        },
        fire: (type, event) => (listeners[type] || []).forEach((fn) => fn(event)),
    }, props);
};

/**
 * A row of tiles scrolled to a position: scrollLeft as the browser reports it (0 down to negative in RTL).
 *
 * @param {boolean} isrtl Right to left.
 * @param {number} scrollleft scrollLeft.
 * @returns {{form: Object, row: Object, track: Object}}
 */
const rowAt = (isrtl, scrollleft) => {
    const track = element({scrollLeft: scrollleft, clientWidth: 100, scrollWidth: 300, scrolls: [],
        querySelectorAll: () => []});
    track.scrollBy = (opts) => track.scrolls.push(opts.left);
    const row = element({querySelector: () => track, querySelectorAll: () => []});
    if (isrtl) {
        rtl.add(track);
        rtl.add(row);
    }
    const form = element({querySelectorAll: () => [row]});
    setupTileGrid(form, null);
    return {form, row, track};
};

test('the faded ends in a left-to-right row', () => {
    assert.equal(rowAt(false, 0).row.dataset.more, 'on');
    assert.equal(rowAt(false, 100).row.dataset.more, 'both');
    assert.equal(rowAt(false, 200).row.dataset.more, 'back');
});

test('the faded ends in a right-to-left row (scrollLeft 0 to negative)', () => {
    assert.equal(rowAt(true, 0).row.dataset.more, 'on');
    assert.equal(rowAt(true, -100).row.dataset.more, 'both');
    assert.equal(rowAt(true, -200).row.dataset.more, 'back');
});

/**
 * Press a row button.
 *
 * @param {Object} row The row.
 * @param {string} action rowon or rowback.
 */
const press = (row, action) => row.fire('click', {
    target: {closest: () => ({dataset: {action}})},
    preventDefault: () => undefined,
});

test('"More choices" scrolls towards the end of the row, in either direction', () => {
    const ltr = rowAt(false, 0);
    press(ltr.row, 'rowon');
    press(ltr.row, 'rowback');
    assert.deepEqual(ltr.track.scrolls, [80, -80]);
    const rtlrow = rowAt(true, 0);
    press(rtlrow.row, 'rowon');
    press(rtlrow.row, 'rowback');
    assert.deepEqual(rtlrow.track.scrolls, [-80, 80]);
});

/**
 * Part tabs a, b, c, with b chosen by its key: which tab the key reaches.
 *
 * @param {boolean} isrtl Right to left.
 * @param {string} key The key pressed on tab b.
 * @returns {string} The id of the tab selected.
 */
const tabKey = (isrtl, key) => {
    const ids = ['a', 'b', 'c'];
    const attrs = new Map();
    const tabs = ids.map((id) => element({id, setAttribute: (n, v) => attrs.set(id + n, v),
        getAttribute: () => 'panel-' + id, focus: () => undefined}));
    const panels = Object.fromEntries(ids.map((id) => ['panel-' + id, element({setAttribute: () => undefined,
        classList: {add: () => undefined}, querySelector: () => null})]));
    globalThis.document = {getElementById: (id) => panels[id]};
    const list = element({querySelectorAll: () => tabs});
    const root = element({querySelector: () => list});
    if (isrtl) {
        rtl.add(list);
        tabs.forEach((tab) => rtl.add(tab));
    }
    let chosen = null;
    setupTabs(root, (panel, tab) => {
        chosen = tab.id;
    }, 1);
    tabs[1].fire('keydown', {key, preventDefault: () => undefined});
    return chosen;
};

test('the tab keys follow the page: the right key goes right', () => {
    assert.equal(tabKey(false, 'ArrowRight'), 'c');
    assert.equal(tabKey(false, 'ArrowLeft'), 'a');
    assert.equal(tabKey(true, 'ArrowRight'), 'a');
    assert.equal(tabKey(true, 'ArrowLeft'), 'c');
});
