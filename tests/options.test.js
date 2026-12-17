/************************************************************************
 * This file is part of Simple Mass Email for EspoCRM.
 *
 * Copyright (C) 2026 Alexis SANTIN
 *
 * SPDX-License-Identifier: AGPL-3.0-or-later
 ************************************************************************/

import {test} from 'node:test';
import assert from 'node:assert/strict';
import {
    DAILY_LIMIT,
    ENABLED,
    PERSONAL_SENDING,
    getDailyLimit,
    getDefaultDailyLimit,
    getDefaultSettings,
    getUserOptionList,
    isDailyLimitUserEditable,
    isEnabled,
    isPersonalSendingOn,
    toStoredValue,
    userEditableParam,
} from '../src/files/client/custom/modules/simple-mass-email/src/helpers/options.js';

const store = values => ({get: name => values[name]});
const EDITABLE = userEditableParam(DAILY_LIMIT);

test('settings never saved: everything on, 45 per 24 hours, users may change it', () => {
    const config = store({});

    assert.equal(isEnabled(config), true);
    assert.equal(isPersonalSendingOn(config), true);
    assert.equal(getDefaultDailyLimit(config), 45);
    assert.equal(isDailyLimitUserEditable(config), true);
    assert.deepEqual(getUserOptionList(config), [DAILY_LIMIT]);
});

test('switched off: no personal sending and no user option', () => {
    const config = store({[ENABLED]: false});

    assert.equal(isEnabled(config), false);
    assert.equal(isPersonalSendingOn(config), false);
    assert.deepEqual(getUserOptionList(config), []);
});

test('personal sending not allowed: no user option', () => {
    const config = store({[PERSONAL_SENDING]: false});

    assert.equal(isEnabled(config), true);
    assert.equal(isPersonalSendingOn(config), false);
    assert.deepEqual(getUserOptionList(config), []);
});

test('the limit not left to users: no user option, the administrator\'s limit applies', () => {
    const config = store({[DAILY_LIMIT]: 30, [EDITABLE]: false});

    assert.deepEqual(getUserOptionList(config), []);
    assert.equal(getDailyLimit(config, store({[DAILY_LIMIT]: 80})), 30);
});

test('a user follows the administrator until they choose', () => {
    const config = store({[DAILY_LIMIT]: 30});

    assert.equal(getDailyLimit(config, store({})), 30);
    assert.equal(getDailyLimit(config, store({[DAILY_LIMIT]: null})), 30);
    assert.equal(getDailyLimit(config, store({[DAILY_LIMIT]: 80})), 80);
    assert.equal(getDailyLimit(config, null), 30);
});

test('invalid limits are ignored', () => {
    assert.equal(getDefaultDailyLimit(store({[DAILY_LIMIT]: 0})), 45);
    assert.equal(getDefaultDailyLimit(store({[DAILY_LIMIT]: -3})), 45);
    assert.equal(getDefaultDailyLimit(store({[DAILY_LIMIT]: 2.5})), 45);
    assert.equal(getDefaultDailyLimit(store({[DAILY_LIMIT]: 'abc'})), 45);
    assert.equal(getDefaultDailyLimit(store({[DAILY_LIMIT]: '60'})), 60);

    const config = store({[DAILY_LIMIT]: 30});

    assert.equal(getDailyLimit(config, store({[DAILY_LIMIT]: 0})), 30);
    assert.equal(getDailyLimit(config, store({[DAILY_LIMIT]: ''})), 30);
});

test('a user\'s choice is stored only when it differs from the administrator\'s limit', () => {
    const config = store({[DAILY_LIMIT]: 30});

    assert.equal(toStoredValue(config, 30), null);
    assert.equal(toStoredValue(config, 80), 80);
    assert.equal(toStoredValue(config, null), null);
    assert.equal(toStoredValue(config, 0), null);
    assert.equal(toStoredValue(store({}), 45), null);
});

test('default settings for the administration page', () => {
    assert.deepEqual(getDefaultSettings(), {
        [ENABLED]: true,
        [PERSONAL_SENDING]: true,
        [DAILY_LIMIT]: 45,
        [EDITABLE]: true,
    });
});
