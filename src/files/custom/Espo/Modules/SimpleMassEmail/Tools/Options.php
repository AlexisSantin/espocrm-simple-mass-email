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

namespace Espo\Modules\SimpleMassEmail\Tools;

use Espo\Core\Utils\Config;

/**
 * The administrator's settings of Simple Mass Email (Administration → Simple Mass Email).
 *
 * - The switch: off, mass emails are written and sent with EspoCRM's own forms and job. Those
 *   already handed to the extension's job go on until they are finished.
 * - Sending from a personal mailbox, which only the administrator allows.
 * - The limit per 24 hours of a personal mailbox: a value for everyone, which users may change
 *   (in their Preferences and on each mass email) only if the administrator lets them.
 *
 * A setting never saved has its default value: everything on, 45 emails per 24 hours.
 */
class Options
{
    public const ENABLED = 'simpleMassEmailEnabled';
    public const PERSONAL_SENDING = 'simpleMassEmailPersonalSending';
    public const DAILY_LIMIT = 'simpleMassEmailDailyLimit';
    public const DAILY_LIMIT_USER_EDITABLE = 'simpleMassEmailDailyLimitUserEditable';

    public const DEFAULT_DAILY_LIMIT = 45;

    /** The settings and their values when nothing is set yet. */
    public const DEFAULT_SETTINGS = [
        self::ENABLED => true,
        self::PERSONAL_SENDING => true,
        self::DAILY_LIMIT => self::DEFAULT_DAILY_LIMIT,
        self::DAILY_LIMIT_USER_EDITABLE => true,
    ];

    public function __construct(private Config $config) {}

    public function isEnabled(): bool
    {
        return $this->config->get(self::ENABLED) !== false;
    }

    /**
     * Whether a mass email can be started from a personal mailbox: Simple Mass Email is on and the
     * administrator allows it.
     */
    public function isPersonalSendingOn(): bool
    {
        return $this->isEnabled() && $this->config->get(self::PERSONAL_SENDING) !== false;
    }

    /**
     * The administrator's limit per 24 hours.
     */
    public function getDailyLimit(): int
    {
        $value = $this->config->get(self::DAILY_LIMIT);

        return is_numeric($value) && (int) $value >= 1 ? (int) $value : self::DEFAULT_DAILY_LIMIT;
    }

    public function isDailyLimitUserEditable(): bool
    {
        return $this->config->get(self::DAILY_LIMIT_USER_EDITABLE) !== false;
    }

    /**
     * The limit that applies to a mass email of a personal mailbox: its own when users may
     * change it, else the administrator's.
     */
    public function getEffectiveDailyLimit(mixed $ownLimit): int
    {
        if (!$this->isDailyLimitUserEditable()) {
            return $this->getDailyLimit();
        }

        return max(1, (int) $ownLimit);
    }
}
