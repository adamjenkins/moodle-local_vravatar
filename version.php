<?php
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
 * Version details for local_vravatar.
 *
 * @package    local_vravatar
 * @copyright  2026 Adam Jenkins <adam@wisecat.net>
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

defined('MOODLE_INTERNAL') || die();

$plugin->component = 'local_vravatar';
$plugin->version = 2026120600;
$plugin->release = '0.2.5';
$plugin->maturity = MATURITY_BETA;
// Moodle 5.3.0 (the v5.3.0 tag's public/version.php: 2026100500.00); Moodle 5.2 is no longer supported (owner,
// 2026-12-05).
$plugin->requires = 2026100500;
$plugin->supported = [503, 503];
// The avatar_appearance hook and the shared avatar builder arrived in mod_vrroom 2026101000, the
// costume assets in 2026101001; the hand styles, face styles and upper body the designer previews
// in mod_vrroom 0.2.0 (2026112700); the avatar modules under their -lazy names (left out of the JavaScript
// every page loads) in mod_vrroom 0.2.1 and its built-in runtime 0.2.1 (both 2026112901); the screen face as a
// coloured device screen, never the first dark one (owner, 2026-11-29), in mod_vrroom 0.2.3 (2026112905); the
// pounamu and bone pendants, with no tattoos (owner, 2026-12-02), in mod_vrroom 0.2.5 and its built-in runtime 0.2.5
// (both 2026120200).
$plugin->dependencies = ['mod_vrroom' => 2026120200, 'vrroomruntime_builtin' => 2026120200];
