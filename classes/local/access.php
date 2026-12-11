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
 * Who may open the "My VR avatar" page.
 *
 * @package    local_vravatar
 * @copyright  2026 Adam Jenkins <adam@wisecat.net>
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
final class access {
    /**
     * Check that the current user may design their own avatar on the page, before anything is shown or saved.
     *
     * Someone who is not logged in goes to the login page (never logged in as guest on the way); the guest account
     * is refused; a user needs local/vravatar:edit in their own user context.
     *
     * @return \context_user The current user's own context.
     */
    public static function require_designer(): \context_user {
        global $USER;
        require_login(null, false);
        if (isguestuser()) {
            throw new \moodle_exception('noguest');
        }
        $context = \context_user::instance((int)$USER->id);
        require_capability('local/vravatar:edit', $context);
        return $context;
    }
}
