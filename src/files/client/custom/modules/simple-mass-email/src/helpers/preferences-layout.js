/************************************************************************
 * This file is part of Simple Mass Email for EspoCRM.
 *
 * Copyright (C) 2026 Alexis SANTIN
 *
 * This program is free software: you can redistribute it and/or modify
 * it under the terms of the GNU Affero General Public License as published by
 * the Free Software Foundation, either version 3 of the License, or
 * (at your option) any later version.
 *
 * This program is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the
 * GNU Affero General Public License for more details.
 *
 * You should have received a copy of the GNU Affero General Public License
 * along with this program. If not, see <https://www.gnu.org/licenses/>.
 *
 * SPDX-License-Identifier: AGPL-3.0-or-later
 ************************************************************************/

/** Preferences fields about emails, in the order they are looked for. */
const EMAIL_FIELDS = ['emailUseExternalClient', 'emailReplyForceHtml', 'emailReplyToAllByDefault', 'signature'];

/**
 * Adds a preference to the Preferences layout with the email preferences (the General block): in
 * the free cell of the first row holding one of them, else on a row of its own below them.
 * Without any email preference, it goes in a block of its own at the end.
 *
 * @param {Object[]} layout Panels of a record layout.
 * @param {string} name The preference field.
 * @return {boolean} Whether the field was added.
 */
export function insertField(layout, name) {
    if (!Array.isArray(layout) || typeof name !== 'string') {
        return false;
    }

    const isCell = (cell, cellName) => !!cell && typeof cell === 'object' && cell.name === cellName;
    const hasCell = (row, cellName) => Array.isArray(row) && row.some(cell => isCell(cell, cellName));

    if (layout.some(panel => (panel.rows || []).some(row => hasCell(row, name)))) {
        return false;
    }

    for (const emailField of EMAIL_FIELDS) {
        for (const panel of layout) {
            const rows = panel.rows || [];
            const row = rows.find(item => hasCell(item, emailField));

            if (!row) {
                continue;
            }

            const freeIndex = row.length === 2 ? row.indexOf(false) : -1;

            if (freeIndex !== -1) {
                row[freeIndex] = {name: name};

                return true;
            }

            const last = rows.reduce((index, item, i) =>
                EMAIL_FIELDS.some(field => hasCell(item, field)) ? i : index, -1);

            rows.splice(last + 1, 0, [{name: name}, false]);

            return true;
        }
    }

    layout.push({rows: [[{name: name}, false]]});

    return true;
}
