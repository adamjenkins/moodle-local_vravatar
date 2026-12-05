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

namespace local_vravatar;

use local_vravatar\local\design;

/**
 * Tests for the upgrade steps.
 *
 * @package    local_vravatar
 * @copyright  2026 Adam Jenkins <adam@wisecat.net>
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
#[\PHPUnit\Framework\Attributes\CoversFunction('xmldb_local_vravatar_upgrade')]
final class upgrade_test extends \advanced_testcase {
    /**
     * 2026120200 (0.2.4, tattoos removed): both tattoo settings go, and every saved design loses its tattoo keys and
     * keeps everything else; other users' designs, other preferences and the other setting are left alone.
     */
    public function test_upgrade_removes_tattoos(): void {
        global $CFG, $DB;
        require_once($CFG->libdir . '/upgradelib.php');
        require_once($CFG->dirroot . '/local/vravatar/db/upgrade.php');
        $this->resetAfterTest();
        set_config('version', 2026120100, 'local_vravatar');
        set_config('allowtattoos', 1, 'local_vravatar');
        set_config('allowculturaltattoos', 1, 'local_vravatar');
        set_config('allowpicture', 1, 'local_vravatar');
        $inked = $this->getDataGenerator()->create_user();
        $plain = $this->getDataGenerator()->create_user();
        $broken = $this->getDataGenerator()->create_user();
        $tattoos = ['tattoo1' => 'anchor', 'tattoo1at' => 'forearmleft', 'tattoo1size' => 'small', 'tattoo1ink' => 'black',
            'tattoo4' => 'compass'];
        set_user_preference(design::PREFERENCE, json_encode(['schema' => design::SCHEMA, 'body' => 'slim'] + $tattoos), $inked);
        $plainjson = json_encode(['schema' => design::SCHEMA, 'body' => 'broad']);
        set_user_preference(design::PREFERENCE, $plainjson, $plain);
        set_user_preference(design::PREFERENCE, '{"tattoo1": broken', $broken);
        set_user_preference('htmleditor', 'textarea', $inked);

        $this->assertTrue(xmldb_local_vravatar_upgrade(2026120100));

        $this->assertFalse(get_config('local_vravatar', 'allowtattoos'));
        $this->assertFalse(get_config('local_vravatar', 'allowculturaltattoos'));
        $this->assertSame('1', get_config('local_vravatar', 'allowpicture'));
        $stored = json_decode($DB->get_field('user_preferences', 'value',
            ['userid' => $inked->id, 'name' => design::PREFERENCE]), true);
        $this->assertSame(['schema' => design::SCHEMA, 'body' => 'slim'], $stored);
        $this->assertSame($plainjson, $DB->get_field('user_preferences', 'value',
            ['userid' => $plain->id, 'name' => design::PREFERENCE]));
        $this->assertSame('{"tattoo1": broken', $DB->get_field('user_preferences', 'value',
            ['userid' => $broken->id, 'name' => design::PREFERENCE]));
        $this->assertSame('textarea', get_user_preferences('htmleditor', null, $inked));
        $this->assertSame('slim', design::load((int)$inked->id)['body']);
    }
}
