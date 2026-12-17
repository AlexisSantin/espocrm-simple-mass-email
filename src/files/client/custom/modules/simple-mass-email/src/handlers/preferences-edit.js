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

import {insertField} from 'simple-mass-email:helpers/preferences-layout';
import {getUserOptionList} from 'simple-mass-email:helpers/options';

/**
 * Preferences: adds the limit per 24 hours of the user's personal mailbox to the email
 * preferences, when the administrator lets users change it. Only for users who can write mass
 * emails, and not when Simple Mass Email is off or personal mailboxes cannot send.
 *
 * The field is inserted into EspoCRM's own layout of the page instead of replacing it, so the
 * page keeps what a later EspoCRM version adds to it. If anything fails, the page stays as
 * EspoCRM made it.
 */
export default class SimpleMassEmailPreferencesHandler {

    /**
     * @param {import('views/record/edit').default} view
     */
    constructor(view) {
        this.view = view;
    }

    process() {
        const view = /** @type {Object.<string, *>} */ this.view;

        try {
            if (!this.canWriteMassEmails()) {
                return;
            }

            const names = getUserOptionList(view.getConfig());

            if (names.length === 0) {
                return;
            }

            const insert = layout => names.reduce((added, name) => insertField(layout, name) || added, false);

            if (view.detailLayout) {
                // The layout was read before this handler ran (it was cached): the fields are
                // built again, before the page is first shown.
                const layout = Espo.Utils.cloneDeep(view.detailLayout);

                if (!insert(layout)) {
                    return;
                }

                view.detailLayout = layout;
                view.gridLayout = null;
                // EspoCRM fills these lists each time it builds the form, without emptying them:
                // each extension that builds it again would add a copy of the tabs.
                view.middlePanelDefs = {};
                view.middlePanelDefsList = [];
                view.createMiddleView();

                return;
            }

            const modify = view.modifyDetailLayout.bind(view);

            view.hasModifyDetailLayout = true;

            view.modifyDetailLayout = layout => {
                modify(layout);
                insert(layout);
            };
        } catch (e) {
            console.warn('Simple Mass Email: the preferences could not be added to the page.', e);
        }
    }

    /**
     * Whether the current user can write mass emails. An administrator always can, also when
     * editing someone else's Preferences.
     *
     * @private
     * @return {boolean}
     */
    canWriteMassEmails() {
        const view = /** @type {Object.<string, *>} */ this.view;
        const acl = view.getAcl();

        return view.getUser().isAdmin() ||
            acl.checkScope('MassEmail', 'create') ||
            acl.checkScope('MassEmail', 'edit');
    }
}
