# Simple Mass Email

[![License: AGPL v3](https://img.shields.io/badge/license-AGPL--3.0-blue.svg)](LICENSE)
![EspoCRM 10.0.3+](https://img.shields.io/badge/EspoCRM-10.0.3%2B-5c7cfa.svg)
![PHP 8.3+](https://img.shields.io/badge/PHP-8.3%2B-777bb4.svg)

An EspoCRM extension to write, test and send a mass email from one screen. Send it now or schedule it, through the company's SMTP or from your own mailbox with a sending limit per 24 hours.

![Mass email form: subject and body on the left; name, target lists, when to send and the Send now and Send Test buttons on the right](docs/screenshots/en/form.png)

## What it changes

In EspoCRM, a mass email is prepared from a campaign: you create an email template on the side, set a status and a start date, then wait for the scheduler. The emails then leave as fast as the hourly limit set by the administrator allows, through the system or a group email account: there is no daily limit and no sending from your own mailbox.

With Simple Mass Email:

- **A "New Mass Email" entry** in the side menu opens the form directly.
- **Subject, body and attachments are written in the form**, without a separate email template, with EspoCRM's placeholder tool just above the body. You can also start from an existing template, which is never modified.
- **Send now or later, on the page**: next to the target lists, choose "Now" or "Later" with a date and time, then click "Send now" or "Schedule Send". No window to open.
- **Sending can leave from your own mailbox** (personal email account), with a limit per 24 hours: 200 contacts with a limit of 45 are sent over 5 days, on their own.
- **The record says where the sending stands**, in plain words: not sent yet, scheduled for a date, starting, sent and waiting, finished or stopped. It refreshes itself while sending, and warns when EspoCRM's scheduler (cron) does not run, the one reason nothing ever leaves. You can pause, resume or cancel a schedule.

## Features

### Send now or schedule

"Date Start" sits at the bottom of the block with the target lists, with two choices side by side: "Now", or "Later", which shows a date and time (tomorrow at 9:00 by default). The button below follows the choice: "Send now" starts the sending within a minute, "Schedule Send" plans it; a time in the past is refused. "Send Test" is next to it. The status and the start date are no longer edited by hand, and there is no window to open.

![Date Start set to Later, tomorrow at 9:00: the button reads Schedule Send](docs/screenshots/en/schedule.png)

The record shows the state of the mass email and the available actions:

| State | Status shown | Buttons |
| --- | --- | --- |
| Draft | Draft | Send now (to schedule it, edit it) |
| Scheduled | Scheduled · date | Send now, Cancel schedule |
| Running | Sending | Pause |
| Suspended | Failed | Send now (resumes with the remaining recipients) |

![A mass email scheduled for tomorrow at 9:00](docs/screenshots/en/scheduled.png)

At the top of the record, a panel says where the sending stands and what happens next: "Not sent yet", "Will be sent automatically on…", "Starting: the first emails leave within a minute", then the counts (sent, pending, failed), refreshed every 20 seconds while sending, and "Sending finished". If EspoCRM's scheduler does not run the sending job, nothing can leave: the panel then says why (cron disabled, the sending job inactive, or cron not run since a given time) and what an administrator must check in Administration → Scheduled Jobs.

Pausing or cancelling a schedule puts the mass email back to draft. Sending it again resumes with the remaining recipients, without writing twice to the same person.

### Sending from your own mailbox, with a limit

Besides the system SMTP and the group accounts, the "SMTP Account" field lists your personal email accounts (those with an SMTP server set up), when the administrator allows it. Pick one, then set the sending limit per 24 hours (your own limit from Preferences, else the administrator's, 45 by default):

- the email leaves from your address;
- the limit applies **to your account**, across all mass emails and tests, over any 24 hours, whatever way your provider counts a day;
- the remaining emails leave automatically on the following days;
- a contact who unsubscribes during the sending does not get the emails planned for the following days.

![Sending through a personal account: 45 sent, 155 pending, next sending possible tomorrow](docs/screenshots/en/progress.png)

If your SMTP server keeps refusing the emails, or the account can no longer be used, the sending is suspended and you get a notification. "Send now" goes on with the remaining contacts.

Only the owner of the account can use it or change the mass email that uses it, administrators included. Other people allowed to edit the mass email can only stop it.

### Test email

"Send Test", next to the sending button, opens EspoCRM's test window: you choose the recipients among users, contacts, leads and accounts. With a personal account, the test leaves from that account and counts towards its limit.

### Attachments

The paperclip of the body, or the "Attachments" field under it, adds files, as in EspoCRM's email template form; every email of the mass email carries them. When a shared template with attachments is changed, its private copy gets copies of the files: the shared template keeps its own.

### Placeholders

Just above the body, EspoCRM's own placeholder tool: pick an entity ("Person" covers contacts, leads, accounts and users) and a field, then "Insert" puts `{Person.firstName}` where the cursor was in the body, or at its end.

### Unsubscribe link

As in EspoCRM, an unsubscribe link is added at the bottom of the email when the body has none (`{optOutLink}`), unless the administrator turned this mandatory link off or the campaign is of the "Informational Email" type. With a personal account, the link is always added, and informational campaigns are refused.

### Campaign

A campaign is not required. A role that can only edit its own campaigns must however pick one (without a campaign, EspoCRM refuses the creation to such a role). The form says so and only offers that user's campaigns.

## Administration

Administration → Messaging → **Simple Mass Email**:

- **Enable Simple Mass Email**. When off, mass emails are written and sent with EspoCRM's own forms and job. Mass emails already handed to the extension go on until they are finished, and so does every mass email of a personal account: EspoCRM's job would send it through the system account, all at once. A paused mass email sent again also stays with the extension, which resumes with the remaining recipients instead of sending to everyone again.
- **Allow sending from a personal email account**, for the administrator alone to decide. When off, personal accounts are no longer offered and no mass email can start sending from one, test emails included. Those already sending go on: set them back to Draft to stop them.
- **Sending limit per 24 hours** of a personal account (45 by default), with **Users can change it**. When ticked, each user can set their own limit in Preferences (General tab, with the email preferences) and change it on each mass email; a user who has not chosen follows the administrator's limit, even after it changes. When unticked, the administrator's limit applies to everyone, mass emails already sending included, and the form shows it read only.

The limit shows in Preferences only for users who can write mass emails.

## Installation

1. Download `simple-mass-email-x.y.z.zip` from the [latest release](https://github.com/AlexisSantin/espocrm-simple-mass-email/releases/latest).
2. In EspoCRM: Administration → Extensions → choose the file → Install.

The installation adds "New Mass Email" to the side menu, right after "Emails", and schedules the sending job every minute. To update, install the new version over the previous one.

## Requirements

- EspoCRM 10.0.3 or later (tested on 10.0.11 and 10.1.1), PHP 8.3 or later.
- EspoCRM's cron must run every minute, as EspoCRM recommends: it starts the sendings. Without it, nothing leaves, and the record of the mass email says so.
- Sending through the system: an outbound address set up in Administration → Outbound Emails, with its SMTP account.
- Sending through a personal account: an active personal email account with its SMTP set up, and a role that allows personal email accounts.
- Non-admin users must be able to create email templates and to read and edit their own: the subject and body are stored in one.

The interface is translated into English, French, German, Spanish (Spain and Mexico), Italian, Portuguese (Brazil and Portugal), Dutch, Russian, Polish, Ukrainian and Turkish. It reuses EspoCRM's own labels where they exist (Schedule Send, Scheduled, Sending, Send Test, Placeholders, Now, the queue statuses…), so in EspoCRM's other languages most of it is translated too, and the few texts of its own show in English. Corrections from native speakers are welcome.

## Good to know

- With a personal account, the emails of a batch leave one after the other, during one run of the cron. They do not appear in the "Sent" folder of your mailbox. Emails you write besides are not counted: keep a margin below your provider's limit.
- The recipient list is set when the sending starts: contacts added to the target lists afterwards are not included.
- If you uninstall the extension during a sending, that sending stays on hold: mass emails being sent or scheduled no longer leave.
- The side menu entry is added to the system tab list. Users with their own tab list (Preferences) can add it themselves: a URL tab to `#MassEmail/create`.
- The side menu link follows the read access to campaigns: a user who can read campaigns but not edit them sees the link, but EspoCRM refuses the creation.

## How it works

- The `SimpleMassEmail` module replaces the native mass email views (`metadata/clientDefs/MassEmail.json`): `recordViews.edit` for the two-column form, `recordViews.detail` for the record and its sending buttons.
- The subject and body are stored in an internal email template, flagged `oneOff`, assigned to its author with their default team and linked through `emailTemplateId`. A shared template is never modified: if it is changed in the form, a private copy is created.
- Sending or scheduling saves the `Pending` status, with the chosen date, or an empty date for "now". On every save, API included, the `SendingStatus` hook replaces it with `Sending` (system or group SMTP) or `Throttled` (personal account); both show as EspoCRM's "Sending", and an empty date becomes the time of the save.
- These two statuses keep the mass email away from the native `ProcessMassEmail` job. The `SimpleMassEmailSendPersonal` job, scheduled every minute, sends them at their date with EspoCRM's `SendingProcessor`: unsubscribe link and headers, campaign tracking, hourly limit `massEmailMaxPerHourCount`. Both jobs therefore never send the same mass email, and an uninstall cannot trigger a mass sending all at once.
- For a personal account, the `SendingProcessor` gets the account's SMTP and sends one email at a time, after checking the limit. The sendings are recorded in the internal `SimpleMassEmailSend` entity, which outlives a deleted mass email. The unsubscribe link is enforced (`massEmailDisableMandatoryOptOutLink` is ignored).
- The module is bundled: `lib/init.js` is declared in `metadata/app/client.json` (`scriptList`).
- The settings are `simpleMassEmailEnabled`, `simpleMassEmailPersonalSending`, `simpleMassEmailDailyLimit` and `simpleMassEmailDailyLimitUserEditable`; a user's own limit is the `simpleMassEmailDailyLimit` preference, stored only when it differs from the administrator's. The server applies them: the `SimpleMassEmail/personalAccounts` route, the record hook `CheckPersonalSending`, the test action, the `SendingStatus` hook and the sending job. When the extension is off, `clientDefs.MassEmail.views` (edit and detail pages) use EspoCRM's own record views.
- `scripts/AfterInstall.php` adds the missing settings with their defaults, adds the side menu entry (link `#MassEmail/create`, `aclScope` = `MassEmail`) after "Emails", schedules the sending job and assigns to their author the internal templates created without an assigned user. The `simpleMassEmailTabAdded` setting avoids bringing back a link the administrator removed. `scripts/AfterUninstall.php` removes the link, the job and the settings.

## License

Copyright (C) 2026 Alexis SANTIN.

Simple Mass Email is free software, released under the [GNU Affero General Public License v3.0 or later](LICENSE), the same license as EspoCRM.
