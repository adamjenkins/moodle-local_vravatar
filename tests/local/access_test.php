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

namespace local_vravatar\local;

/**
 * Tests for who may open the "My VR avatar" page (index.php).
 *
 * @package    local_vravatar
 * @category   test
 * @copyright  2026 Adam Jenkins <adam@wisecat.net>
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 * @covers     \local_vravatar\local\access
 */
final class access_test extends \advanced_testcase {
    /**
     * A user may open their own designer; the context is their own.
     */
    public function test_user_allowed(): void {
        $this->resetAfterTest();
        $user = $this->getDataGenerator()->create_user();
        $this->setUser($user);
        $context = access::require_designer();
        $this->assertSame(\context_user::instance($user->id)->id, $context->id);
    }

    /**
     * Someone who is not logged in is sent to log in (a redirect, which PHPUnit turns into an exception), even where
     * the site logs visitors in as guest automatically.
     */
    public function test_not_logged_in_sent_to_login(): void {
        $this->resetAfterTest();
        set_config('autologinguests', 1);
        $this->setUser(0);
        try {
            access::require_designer();
            $this->fail('A visitor who is not logged in got the page');
        } catch (\moodle_exception $e) {
            $this->assertSame('redirecterrordetected', $e->errorcode);
        }
        $this->assertFalse(isguestuser(), 'The visitor was not logged in as guest on the way');
    }

    /**
     * The guest account is refused.
     */
    public function test_guest_refused(): void {
        $this->resetAfterTest();
        $this->setGuestUser();
        try {
            access::require_designer();
            $this->fail('The guest got the page');
        } catch (\moodle_exception $e) {
            $this->assertSame('noguest', $e->errorcode);
        }
    }

    /**
     * A user without local/vravatar:edit is refused.
     */
    public function test_requires_capability(): void {
        global $DB;
        $this->resetAfterTest();
        $user = $this->getDataGenerator()->create_user();
        $roleid = $DB->get_field('role', 'id', ['shortname' => 'user'], MUST_EXIST);
        assign_capability('local/vravatar:edit', CAP_PROHIBIT, $roleid, \context_system::instance()->id, true);
        accesslib_clear_all_caches_for_unit_testing();
        $this->setUser($user);
        $this->assertFalse(has_capability('local/vravatar:edit', \context_user::instance($user->id)));
        $this->expectException(\required_capability_exception::class);
        access::require_designer();
    }
}
