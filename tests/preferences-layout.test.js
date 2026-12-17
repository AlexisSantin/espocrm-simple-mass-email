/************************************************************************
 * This file is part of Simple Mass Email for EspoCRM.
 *
 * Copyright (C) 2026 Alexis SANTIN
 *
 * SPDX-License-Identifier: AGPL-3.0-or-later
 ************************************************************************/

import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {insertField} from '../src/files/client/custom/modules/simple-mass-email/src/helpers/preferences-layout.js';

const NAME = 'simpleMassEmailDailyLimit';
const espoLayout = () => JSON.parse(readFileSync(
    new URL('../site/application/Espo/Resources/layouts/Preferences/detail.json', import.meta.url), 'utf8'));

const cells = layout => layout.flatMap(panel => (panel.rows || []).flatMap(row => row.map(cell => cell && cell.name)));

test('EspoCRM\'s layout: next to the external email client, in the free cell', () => {
    const layout = espoLayout();

    assert.equal(insertField(layout, NAME), true);

    const row = layout.flatMap(panel => panel.rows || [])
        .find(item => item.some(cell => cell && cell.name === 'emailUseExternalClient'));

    assert.deepEqual(row.map(cell => cell && cell.name), ['emailUseExternalClient', NAME]);
    assert.equal(cells(layout).filter(name => name === NAME).length, 1);
});

test('added once', () => {
    const layout = espoLayout();

    insertField(layout, NAME);

    assert.equal(insertField(layout, NAME), false);
    assert.equal(cells(layout).filter(name => name === NAME).length, 1);
});

test('no free cell: on a row of its own below the email preferences', () => {
    const layout = [
        {rows: [[{name: 'language'}, false]]},
        {rows: [
            [{name: 'emailReplyToAllByDefault'}, {name: 'emailReplyForceHtml'}],
            [{name: 'emailUseExternalClient'}, {name: 'other'}],
            [{name: 'signature'}],
            [{name: 'followCreatedEntities'}, false],
        ]},
    ];

    assert.equal(insertField(layout, NAME), true);
    assert.deepEqual(layout[1].rows[3], [{name: NAME}, false]);
    assert.deepEqual(layout[1].rows[4], [{name: 'followCreatedEntities'}, false]);
});

test('no email preference: a block of its own at the end', () => {
    const layout = [{rows: [[{name: 'theme'}, false]]}];

    assert.equal(insertField(layout, NAME), true);
    assert.deepEqual(layout[1], {rows: [[{name: NAME}, false]]});
});

test('not a layout: nothing happens', () => {
    assert.equal(insertField(null, NAME), false);
    assert.equal(insertField([], null), false);
});
