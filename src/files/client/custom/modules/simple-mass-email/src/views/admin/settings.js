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

import SettingsEditRecordView from 'views/settings/record/edit';
import {
    DAILY_LIMIT,
    ENABLED,
    PERSONAL_SENDING,
    getDefaultSettings,
    userEditableParam,
} from 'simple-mass-email:helpers/options';

const WHEN_ENABLED = {
    attribute: ENABLED,
    type: 'isTrue',
};

const WHEN_PERSONAL = {
    attribute: PERSONAL_SENDING,
    type: 'isTrue',
};

/**
 * Administration → Simple Mass Email: the switch, sending from a personal mailbox, and its limit
 * per 24 hours with whether users may choose their own. The personal mailbox block shows while
 * Simple Mass Email is on, its limit while personal mailboxes can send.
 */
export default class SimpleMassEmailSettingsView extends SettingsEditRecordView {

    layoutName = 'simpleMassEmail'

    setup() {
        // Settings never saved yet show the values that apply.
        for (const [name, value] of Object.entries(getDefaultSettings())) {
            if (typeof this.model.get(name) !== typeof value || this.model.get(name) === '') {
                this.model.set(name, value);
            }
        }

        const whenPersonal = {visible: {conditionGroup: [WHEN_ENABLED, WHEN_PERSONAL]}};

        this.dynamicLogicDefs = {
            ...this.dynamicLogicDefs,
            fields: {
                ...(this.dynamicLogicDefs?.fields || {}),
                [PERSONAL_SENDING]: {visible: {conditionGroup: [WHEN_ENABLED]}},
                [DAILY_LIMIT]: {
                    ...whenPersonal,
                    required: {conditionGroup: [WHEN_ENABLED, WHEN_PERSONAL]},
                },
                [userEditableParam(DAILY_LIMIT)]: whenPersonal,
            },
            panels: {simpleMassEmailPersonal: {visible: {conditionGroup: [WHEN_ENABLED]}}},
        };

        super.setup();
    }
}
