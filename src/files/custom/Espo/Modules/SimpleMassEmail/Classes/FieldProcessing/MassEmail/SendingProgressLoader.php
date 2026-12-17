<?php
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

namespace Espo\Modules\SimpleMassEmail\Classes\FieldProcessing\MassEmail;

use Espo\Core\Field\DateTime;
use Espo\Core\FieldProcessing\Loader;
use Espo\Core\FieldProcessing\Loader\Params;
use Espo\Core\Utils\Config;
use Espo\Modules\Crm\Entities\EmailQueueItem;
use Espo\Modules\Crm\Entities\MassEmail;
use Espo\Modules\SimpleMassEmail\Tools\Options;
use Espo\Modules\SimpleMassEmail\Tools\PersonalSending\Runner;
use Espo\Modules\SimpleMassEmail\Tools\PersonalSending\SendLog;
use Espo\ORM\Entity;
use Espo\ORM\EntityManager;

/**
 * Where the sending stands, for the record view: counts, the limit of a personal account, and
 * whether EspoCRM's scheduler runs the sending job at all (without it, nothing ever leaves).
 *
 * @implements Loader<MassEmail>
 */
class SendingProgressLoader implements Loader
{
    private const JOB = 'SimpleMassEmailSendPersonal';

    /** The job runs every minute: later than this, it is not running. */
    private const LATE_MINUTES = 3;

    public function __construct(
        private EntityManager $entityManager,
        private SendLog $sendLog,
        private Config $config,
        private Options $options,
    ) {}

    public function process(Entity $entity, Params $params): void
    {
        if ($params->hasSelect() && !$params->hasInSelect('sendingProgress')) {
            return;
        }

        $pending = $this->countItems($entity, EmailQueueItem::STATUS_PENDING);
        $sent = $this->countItems($entity, EmailQueueItem::STATUS_SENT);
        $failed = $this->countItems($entity, EmailQueueItem::STATUS_FAILED);
        $accountId = $entity->get('emailAccountId');

        $progress = (object) [
            'sent' => $sent,
            'failed' => $failed,
            'pending' => $pending,
        ];

        $this->addSchedulerIssue($entity, $progress);

        if ($accountId) {
            $limit = $this->options->getEffectiveDailyLimit($entity->get('dailyLimit'));

            // The limit the job applies: the administrator's one when users may not change it.
            $entity->set('dailyLimit', $limit);

            $progress->limit = $limit;
            $progress->usedInWindow = $this->sendLog->countInWindow($accountId);
            $progress->nextSlotAt = $this->sendLog->getNextSlotAt($accountId, $limit)?->toString();
            $progress->daysLeft = (int) ceil($pending / $limit);
        }

        $entity->set('sendingProgress', $progress);
    }

    /**
     * For a mass email due to be sent: is anything going to send it?
     */
    private function addSchedulerIssue(MassEmail $entity, object $progress): void
    {
        $startAt = $entity->get('startAt');

        if (
            !in_array($entity->getStatus(), [Runner::STATUS_SENDING, Runner::STATUS_THROTTLED], true) ||
            !$startAt ||
            DateTime::fromString($startAt)->isGreaterThan(DateTime::createNow())
        ) {
            return;
        }

        if ($this->config->get('cronDisabled')) {
            $progress->issue = 'cronDisabled';

            return;
        }

        $job = $this->entityManager
            ->getRDBRepository('ScheduledJob')
            ->where(['job' => self::JOB])
            ->findOne();

        if (!$job || $job->get('status') !== 'Active') {
            $progress->issue = 'jobInactive';

            return;
        }

        $lastRun = $job->get('lastRun');
        $threshold = DateTime::createNow()->addMinutes(-self::LATE_MINUTES);

        $progress->jobLastRun = $lastRun;

        // Leave the job time for its first run after the sending was asked for.
        if (DateTime::fromString($startAt)->isGreaterThan($threshold)) {
            return;
        }

        if (!$lastRun || $threshold->isGreaterThan(DateTime::fromString($lastRun))) {
            $progress->issue = 'notRunning';
        }
    }

    private function countItems(MassEmail $massEmail, string $status): int
    {
        return $this->entityManager
            ->getRDBRepositoryByClass(EmailQueueItem::class)
            ->where([
                'massEmailId' => $massEmail->getId(),
                'status' => $status,
                'isTest' => false,
            ])
            ->count();
    }
}
