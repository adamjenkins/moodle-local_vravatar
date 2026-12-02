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
 * Upgrade steps of the VR avatar plugin.
 *
 * @package    local_vravatar
 * @copyright  2026 Adam Jenkins <adam@wisecat.net>
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

/**
 * Upgrade the plugin from an older version.
 *
 * @param int $oldversion The version upgraded from.
 * @return bool
 */
function xmldb_local_vravatar_upgrade($oldversion) {
    global $DB;

    if ($oldversion < 2026120200) {
        // Tattoos are removed (0.2.4): their two settings go, and every saved design loses its tattoo keys.
        // Reading a design drops them anyway (design::clean()); this keeps them out of the stored preference
        // and of a privacy export too. Safe to run again: a design without tattoo keys is left as it is.
        unset_config('allowtattoos', 'local_vravatar');
        unset_config('allowculturaltattoos', 'local_vravatar');
        $like = $DB->sql_like('value', ':tattoo');
        $params = ['name' => 'local_vravatar_design', 'tattoo' => '%"tattoo%'];
        $rows = $DB->get_recordset_select('user_preferences', "name = :name AND $like", $params);
        foreach ($rows as $row) {
            $document = json_decode($row->value, true);
            if (!is_array($document)) {
                continue;
            }
            foreach (array_keys($document) as $key) {
                if (preg_match('/^tattoo[1-4](at|size|ink)?$/', (string)$key)) {
                    unset($document[$key]);
                }
            }
            $DB->set_field('user_preferences', 'value', json_encode($document), ['id' => $row->id]);
            mark_user_preferences_changed($row->userid);
        }
        $rows->close();

        upgrade_plugin_savepoint(true, 2026120200, 'local', 'vravatar');
    }

    return true;
}
