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

/**
 * The settings of Simple Mass Email and the choice each user may make.
 *
 * The administrator switches Simple Mass Email on or off, allows sending from a personal mailbox
 * or not (theirs alone to decide), and gives the limit per 24 hours of a personal mailbox, which
 * users may change only if the administrator lets them. A user follows the administrator's limit
 * until they choose another one: their preference is stored only when it differs from it, so a
 * later change by the administrator reaches everyone who had not chosen otherwise. A preference
 * the administrator no longer lets users change is ignored, even if it is still stored.
 *
 * `config` and `preferences` are anything with a `get(name)` method: EspoCRM's settings and a
 * Preferences model.
 */

/** Whether Simple Mass Email is on. Off, mass emails use EspoCRM's own forms. */
export const ENABLED = 'simpleMassEmailEnabled';

/** Whether users may send from their personal mailbox. Only the administrator decides. */
export const PERSONAL_SENDING = 'simpleMassEmailPersonalSending';

/** The option: the limit per 24 hours of a personal mailbox. */
export const DAILY_LIMIT = 'simpleMassEmailDailyLimit';

/** The limit when the administrator has not given one. */
export const DEFAULT_DAILY_LIMIT = 45;

/** Appended to an option's name: the setting that lets users change it. */
const USER_EDITABLE = 'UserEditable';

/**
 * @param {string} name An option.
 * @return {string} The setting that lets users change it.
 */
export function userEditableParam(name) {
    return name + USER_EDITABLE;
}

/**
 * @param {*} value
 * @return {number|null} A whole number of 1 or more, else null.
 */
function toLimit(value) {
    const number = typeof value === 'string' && value.trim() !== '' ? Number(value) : value;

    return Number.isInteger(number) && number >= 1 ? number : null;
}

/**
 * @param {{get: function(string): *}} config
 * @return {boolean}
 */
export function isEnabled(config) {
    return config.get(ENABLED) !== false;
}

/**
 * Whether a mass email can be sent from a personal mailbox: Simple Mass Email is on and the
 * administrator allows it.
 *
 * @param {{get: function(string): *}} config
 * @return {boolean}
 */
export function isPersonalSendingOn(config) {
    return isEnabled(config) && config.get(PERSONAL_SENDING) !== false;
}

/**
 * The administrator's limit per 24 hours.
 *
 * @param {{get: function(string): *}} config
 * @return {number}
 */
export function getDefaultDailyLimit(config) {
    return toLimit(config.get(DAILY_LIMIT)) ?? DEFAULT_DAILY_LIMIT;
}

/**
 * @param {{get: function(string): *}} config
 * @return {boolean}
 */
export function isDailyLimitUserEditable(config) {
    return config.get(userEditableParam(DAILY_LIMIT)) !== false;
}

/**
 * The limit that applies to a user's new mass emails.
 *
 * @param {{get: function(string): *}} config
 * @param {{get: function(string): *}|null} preferences
 * @return {number}
 */
export function getDailyLimit(config, preferences) {
    const value = getDefaultDailyLimit(config);

    if (!preferences || !isDailyLimitUserEditable(config)) {
        return value;
    }

    return toLimit(preferences.get(DAILY_LIMIT)) ?? value;
}

/**
 * The options a user may change; none when Simple Mass Email is off or personal mailboxes cannot
 * send.
 *
 * @param {{get: function(string): *}} config
 * @return {string[]}
 */
export function getUserOptionList(config) {
    if (!isPersonalSendingOn(config) || !isDailyLimitUserEditable(config)) {
        return [];
    }

    return [DAILY_LIMIT];
}

/**
 * What to store for a user's limit: nothing when it is the administrator's limit or not a valid
 * limit, so that they keep following the administrator.
 *
 * @param {{get: function(string): *}} config
 * @param {*} value
 * @return {number|null}
 */
export function toStoredValue(config, value) {
    const limit = toLimit(value);

    return limit === null || limit === getDefaultDailyLimit(config) ? null : limit;
}

/**
 * The settings with their values when nothing is set yet, for the administration page.
 *
 * @return {Object.<string, *>}
 */
export function getDefaultSettings() {
    return {
        [ENABLED]: true,
        [PERSONAL_SENDING]: true,
        [DAILY_LIMIT]: DEFAULT_DAILY_LIMIT,
        [userEditableParam(DAILY_LIMIT)]: true,
    };
}
