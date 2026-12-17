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

import MassEmailDetailView from 'crm:views/mass-email/detail';
import {isEnabled} from 'simple-mass-email:helpers/options';

/** EspoCRM's own record view, used when the administrator turns Simple Mass Email off. */
const NATIVE_RECORD_VIEW = 'crm:views/mass-email/record/detail';

/**
 * The mass email page: the extension's record view, or EspoCRM's own one when Simple Mass Email
 * is off.
 */
export default class SimpleMassEmailDetailPageView extends MassEmailDetailView {

    getRecordViewName() {
        if (!isEnabled(this.getConfig()) && this.viewMode === 'detail') {
            return NATIVE_RECORD_VIEW;
        }

        return super.getRecordViewName();
    }
}
