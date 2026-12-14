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

import MassEmailDetailView from 'crm:views/mass-email/record/detail';
import Ui from 'ui';
import {
    getSendingState,
    getSendNowMessage,
    getSentMessage,
} from 'simple-mass-email:views/mass-email/helpers/sending';

// While a sending runs, the record refreshes itself: the user sees it start and progress.
const REFRESH_INTERVAL = 20000;

// The sending actions available in each state.
const STATE_ACTIONS = {
    draft: ['sendNow'],
    failed: ['sendNow'],
    scheduled: ['sendNow', 'cancelSchedule'],
    running: ['pause'],
    done: [],
};

class SimpleMassEmailDetailView extends MassEmailDetailView {

    // The subject and body are stored in an EmailTemplate, so editing goes through the dedicated edit view.
    editModeDisabled = true;

    hasModifyDetailLayout = true;

    setup() {
        super.setup();

        if (!this.getAcl().checkModel(this.model, 'edit')) {
            return;
        }

        // EspoCRM's own labels where it has one: they are translated in all its languages.
        const buttons = [
            {name: 'sendNow', text: this.translate('Send now', 'labels', 'SimpleMassEmail'), style: 'primary'},
            {name: 'cancelSchedule', text: this.translate('Cancel schedule', 'labels', 'SimpleMassEmail')},
            {name: 'pause', text: this.translate('Pause', 'labels', 'SimpleMassEmail')},
        ];

        // Added hidden, then shown according to the state, before the native buttons.
        buttons.reverse().forEach(item => this.addButton({...item, hidden: true}, true));

        this.updateSendingButtons();

        this.listenTo(this.model, 'sync', () => this.updateSendingButtons());

        this.setupRefresh();
    }

    setupRefresh() {
        const timer = setInterval(() => {
            if (document.hidden || getSendingState(this, this.model) !== 'running') {
                return;
            }

            this.model.fetch();
        }, REFRESH_INTERVAL);

        this.once('remove', () => clearInterval(timer));
    }

    updateSendingButtons() {
        const visible = STATE_ACTIONS[getSendingState(this, this.model)] || [];

        ['sendNow', 'cancelSchedule', 'pause'].forEach(name => {
            visible.includes(name) ? this.showActionItem(name) : this.hideActionItem(name);
        });
    }

    getPersonalLimit() {
        return this.model.get('emailAccountId') ? this.model.get('dailyLimit') : null;
    }

    actionSendNow() {
        Ui.confirm(getSendNowMessage(this, this.getPersonalLimit()), {
            confirmText: this.translate('Send now', 'labels', 'SimpleMassEmail'),
            cancelText: this.translate('Cancel', 'labels'),
            confirmStyle: 'primary',
        }).then(() => this.saveSending({status: 'Pending', startAt: null}, getSentMessage(this, null)));
    }

    actionCancelSchedule() {
        this.saveSending({status: 'Draft'}, this.translate('scheduleCancelled', 'messages', 'SimpleMassEmail'));
    }

    actionPause() {
        this.saveSending({status: 'Draft'}, this.translate('sendingPaused', 'messages', 'SimpleMassEmail'));
    }

    /**
     * Pending is handed to the extension's job, Draft stops it: the queue already built is kept.
     */
    async saveSending(attributes, message) {
        Ui.notifyWait();

        try {
            await this.model.save(attributes, {patch: true});
        }
        catch (e) {
            return;
        }

        Ui.success(message);
    }

    modifyDetailLayout(layout) {
        super.modifyDetailLayout(layout);

        // Where the sending stands, first and in plain words, whatever the state.
        layout.unshift({
            rows: [
                [{name: 'sendingProgress'}],
            ],
        });

        if (!this.model.get('emailAccountId')) {
            return;
        }

        // The limit of a personal account, with the other SMTP settings.
        const smtpPanel = layout.find(panel =>
            (panel.rows || []).some(row => (row || []).some(cell => cell && cell.name === 'smtpAccount'))
        );

        if (smtpPanel) {
            smtpPanel.rows.push([{name: 'dailyLimit'}, false]);

            return;
        }

        layout.push({rows: [[{name: 'dailyLimit'}, false]]});
    }
}

export default SimpleMassEmailDetailView;
