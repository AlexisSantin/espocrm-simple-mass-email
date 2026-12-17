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

import IntFieldView from 'views/fields/int';
import {getDailyLimit, toStoredValue} from 'simple-mass-email:helpers/options';

/**
 * The limit per 24 hours of the user's personal mailbox, in Preferences: the field shows the limit
 * that applies to the user, the administrator's one until they choose another. Their choice is
 * stored only when it differs from the administrator's limit, so that they keep following it
 * otherwise. Emptied, the field goes back to the administrator's limit.
 *
 * The model of the Preferences page is its own copy, so showing the limit that applies in it
 * changes nothing elsewhere.
 */
export default class SimpleMassEmailDailyLimitFieldView extends IntFieldView {

    setup() {
        /** @private What was stored before the page showed the limit that applies. */
        this.storedValue = this.model.get(this.name) ?? null;

        this.model.set(this.name, getDailyLimit(this.getConfig(), this.model), {silent: true});

        super.setup();
    }

    fetch() {
        // Not shown (no input to read): what was stored stays as it is.
        if (!this.$element || !this.$element.length) {
            return {[this.name]: this.storedValue};
        }

        const data = super.fetch();

        return {[this.name]: toStoredValue(this.getConfig(), data[this.name])};
    }
}
