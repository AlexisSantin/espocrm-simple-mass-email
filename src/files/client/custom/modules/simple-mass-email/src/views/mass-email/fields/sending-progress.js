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
 * Where the sending of a mass email stands, in plain words: not sent yet, scheduled, starting,
 * progress, finished or stopped, and a warning when nothing can leave.
 */

import BaseFieldView from 'views/fields/base';
import {getSendingState} from 'simple-mass-email:views/mass-email/helpers/sending';

class SimpleMassEmailSendingProgressFieldView extends BaseFieldView {

    // language=Handlebars
    detailTemplateContent = `
        {{#if warning}}<div class="alert alert-warning simple-mass-email-alert">{{warning}}</div>{{/if}}
        {{#each lines}}<div>{{this}}</div>{{/each}}
    `;

    getAttributeList() {
        return [...super.getAttributeList(), 'status', 'startAt'];
    }

    setup() {
        super.setup();

        this.listenTo(this.model, 'change:status change:startAt', () => {
            if (this.isRendered()) {
                this.reRender();
            }
        });
    }

    data() {
        return {
            ...super.data(),
            isNotEmpty: true,
            warning: this.getWarning(),
            lines: this.getLines(),
        };
    }

    /**
     * Why nothing leaves, when EspoCRM's scheduler does not run the sending job.
     */
    getWarning() {
        const progress = this.model.get(this.name) || {};

        if (getSendingState(this, this.model) !== 'running' || !progress.issue) {
            return null;
        }

        if (progress.issue === 'notRunning' && progress.jobLastRun) {
            return this.format('issueNotRunning', {date: this.getDateTime().toDisplay(progress.jobLastRun)}, 'messages');
        }

        const key = {
            cronDisabled: 'issueCronDisabled',
            jobInactive: 'issueJobInactive',
            notRunning: 'issueNeverRun',
        }[progress.issue];

        return key ? this.translate(key, 'messages', 'SimpleMassEmail') : null;
    }

    getLines() {
        const progress = this.model.get(this.name) || {};
        const state = getSendingState(this, this.model);
        const hasQueue = (progress.sent || 0) + (progress.pending || 0) + (progress.failed || 0) > 0;

        if (state === 'draft') {
            return [this.translate('stateDraft', 'labels', 'SimpleMassEmail')];
        }

        if (state === 'scheduled') {
            return [this.format('stateScheduled', {date: this.getDateTime().toDisplay(this.model.get('startAt'))})];
        }

        if (state === 'running' && !hasQueue) {
            return progress.issue ? [] : [this.translate('stateStarting', 'labels', 'SimpleMassEmail')];
        }

        const lines = [];

        if (state === 'done') {
            lines.push(this.translate('stateComplete', 'labels', 'SimpleMassEmail'));
        }

        if (state === 'failed') {
            lines.push(this.translate('stateFailed', 'labels', 'SimpleMassEmail'));
        }

        // The statuses of the queue, as EspoCRM translates them.
        lines.push([
            ['Sent', progress.sent || 0],
            ['Pending', progress.pending || 0],
            ['Failed', progress.failed || 0],
        ].map(([status, count]) => this.getLanguage().translateOption(status, 'status', 'EmailQueueItem') + ': ' + count)
            .join(' · '));

        // A personal account: its limit over 24 hours.
        if (!progress.limit) {
            return lines;
        }

        lines.push(this.format('progressWindow', progress));

        if (this.model.get('status') !== 'Throttled' || !progress.pending) {
            return lines;
        }

        if (progress.nextSlotAt) {
            lines.push(this.format('progressNext', {
                date: this.getDateTime().toDisplay(progress.nextSlotAt),
            }));
        }

        lines.push(this.format('progressDays', progress));

        return lines;
    }

    format(key, values, category = 'labels') {
        let text = this.translate(key, category, 'SimpleMassEmail');

        Object.keys(values).forEach(name => {
            text = text.replace(`{${name}}`, values[name]);
        });

        return text;
    }
}

export default SimpleMassEmailSendingProgressFieldView;
