/**
 * Free first-fix templates (v4): 5 copy-paste Property Management templates
 * covering every leak category, plus recruitment, marketing, solar, and general.
 * Zero em dashes, zero exclamation marks, zero banned buzzwords.
 */

/** @typedef {{ id?: string, industry: string, leakCategory: string, title: string, intro: string, messages: Array<{label: string, channel: string, body: string}>, closing: string }} FreeFix */

/** @type {FreeFix[]} */
export const FREE_FIXES = [
  // ---- PROPERTY MANAGEMENT & LETTING AGENCIES (5 copy-paste templates) ----
  {
    id: 'prop-fix-cert-chase',
    industry: 'property',
    leakCategory: 'admin',
    title: 'Compliance cert chase sequence (60 / 30 / 14 days)',
    intro:
      'Copy-paste sequence for Gas Safety, EICR, and statutory renewals so every chase is timestamped and logged on file.',
    messages: [
      {
        label: 'T-60 days: Landlord renewal notice',
        channel: 'Email',
        body: 'Subject: Action due in 60 days: {{certType}} for {{propertyAddress}}\n\nHi {{landlordName}},\n\nThe {{certType}} for {{propertyAddress}} expires on {{expiryDate}}. Reply APPROVE to instruct our approved contractor ({{contractorName}}, est. {{feeEstimate}}), or reply with your own contractor details and booking date.\n\nRegards,\n{{pmName}}',
      },
      {
        label: 'T-30 days: Tenant access window request',
        channel: 'Email / SMS',
        body: 'Hi {{tenantName}}, we need to complete the statutory {{certType}} inspection at {{propertyAddress}} before {{expiryDate}}. Please reply with two weekday windows that work for contractor access (minimum 24h/48h notice honoured).',
      },
      {
        label: 'T-14 days: Escalation & logged proof of steps',
        channel: 'Email (PM sign-off)',
        body: 'Subject: Urgent: {{certType}} expires in 14 days at {{propertyAddress}}\n\nHi {{landlordName}},\n\nWe sent renewal notices on {{date1}} and {{date2}} and are logging all attempts on file. Please confirm contractor instruction today so the property stays compliant and able to market or re-let without penalty risk.\n\nRegards,\n{{pmName}}',
      },
    ],
    closing: 'Built inside your own mailbox and cloud drive, this sequence runs on schedule with human sign-off on every date and fault code.',
  },
  {
    id: 'prop-fix-repair-intake',
    industry: 'property',
    leakCategory: 'lost-leads',
    title: 'Off-portal repair intake checklist (WhatsApp, email & phone)',
    intro:
      'Captures tenants who text or email outside your repair portal, flags emergencies or damp immediately, and stops back-and-forth.',
    messages: [
      {
        label: 'Instant receipt + 1 clarifying prompt',
        channel: 'WhatsApp / Email',
        body: 'Thanks {{tenantName}}, we have logged your repair message for {{propertyAddress}} under ref {{ticketRef}}. To get the right trade booked faster, please reply once with:\n1) A clear photo or short video of the issue\n2) Which room it is in\n3) Two access windows (or confirm keys can be used).',
      },
      {
        label: 'Emergency or damp/mould P1 handoff',
        channel: 'Static safety reply + PM alert',
        body: 'We have flagged this as urgent for {{propertyAddress}} and passed your message and photos straight to {{pmName}}. If you smell gas, have active flooding, or an electrical hazard, call our emergency line on {{emergencyPhone}} right away.',
      },
      {
        label: 'Logged & ETA confirmation',
        channel: 'WhatsApp / Email',
        body: 'Update on {{ticketRef}} ({{propertyAddress}}): logged in our maintenance tracker and sent to {{contractorName}}. We will message you with the attendance window as soon as the date is confirmed.',
      },
    ],
    closing: 'Sits beside Fixflo or your existing PMS so off-portal messages never vanish in a shared inbox.',
  },
  {
    id: 'prop-fix-owner-quote',
    industry: 'property',
    leakCategory: 'followup',
    title: 'One-tap landlord quote approval chase (0h / 24h / 48h)',
    intro:
      'Turns 5-day email threads into clear 24-hour landlord decisions while keeping a timestamped trail if a repair stalls.',
    messages: [
      {
        label: 'Hour 0: Structured approval card',
        channel: 'Email',
        body: 'Subject: Approval needed ({{quoteTotal}}): {{issueSummary}} at {{propertyAddress}}\n\nHi {{landlordName}},\n\nFault: {{issueSummary}} (photos attached)\nContractor quote: {{contractorName}}, {{quoteTotal}} incl. tax (above {{approvalLimit}} standing limit)\n\nReply with one word:\n- APPROVE (instruct {{contractorName}})\n- SECOND QUOTE (source one more quote)\n- CALL ME (discuss with {{pmName}}).',
      },
      {
        label: '24h polite nudge',
        channel: 'SMS / Email',
        body: 'Quick check on the {{quoteTotal}} quote for {{issueSummary}} at {{propertyAddress}} sent yesterday. Reply APPROVE, SECOND QUOTE, or CALL ME so we can update the tenant today.',
      },
      {
        label: '48h escalation noting turnaround impact',
        channel: 'Email (PM sign-off)',
        body: 'Subject: Following up: {{issueSummary}} at {{propertyAddress}} awaiting sign-off\n\nHi {{landlordName}},\n\nChecking in again on {{quoteTotal}} for {{issueSummary}}. Until we have written sign-off, works remain on hold and contractor availability may slip into next week. Please reply APPROVE or let us know if you would like a quick call.',
      },
    ],
    closing: 'One-tap web approval cards record the landlord decision and timestamp automatically without asking them to remember a portal password.',
  },
  {
    id: 'prop-fix-owner-digest',
    industry: 'property',
    leakCategory: 'referrals',
    title: 'Month-end owner digest & uniform review check-in',
    intro:
      'Gives landlords a crisp monthly summary alongside a CMA DMCC Act 2024 compliant, non-gated review invite and separate referral note.',
    messages: [
      {
        label: 'Month-end 3-bullet owner digest',
        channel: 'Email (PM review before send)',
        body: 'Subject: {{month}} property summary for {{propertyAddress}}\n\nHi {{landlordName}},\n\n1) Rent & statement: {{rentStatus}} (full statement attached)\n2) Maintenance: {{completedJobsSummary}}\n3) Compliance & next milestone: {{complianceStatus}}; next inspection or cert due {{nextDueDate}}.\n\nReply here if you would like to walk through any item.',
      },
      {
        label: 'Uniform milestone review invite (no gating)',
        channel: 'Email (sent equally at fixed milestones)',
        body: 'Subject: Quick feedback on {{propertyAddress}}\n\nHi {{contactName}},\n\nWe send this after every move-in and completed repair so we can keep improving. You can leave a public Google review here: {{googleReviewUrl}}.\n\nPrefer to speak privately with our branch director instead? Reply directly to this email.',
      },
      {
        label: 'Decoupled landlord referral check-in (Day +10)',
        channel: 'Email (separate from reviews)',
        body: 'Hi {{landlordName}},\n\nIf you know another landlord in {{area}} tired of chasing safety certs or repair quotes, feel free to forward this note or reply with their name. We are happy to run a free compliance readiness check for their property.',
      },
    ],
    closing: 'Uniform milestone triggers stay compliant with Google and UK CMA review rules while cutting hours off month-end Friday admin.',
  },
  {
    id: 'prop-fix-viewing-prequal',
    industry: 'property',
    leakCategory: 'response',
    title: 'Tenant viewing pre-qualification reply',
    intro:
      'Replies to portal enquiries in minutes with objective, non-discriminatory questions and viewing confirmation reminders.',
    messages: [
      {
        label: 'Instant portal enquiry reply',
        channel: 'Email',
        body: 'Subject: Viewing details for {{propertyAddress}}\n\nHi {{applicantName}},\n\nThanks for your enquiry on {{propertyAddress}} (advertised at {{advertisedRent}}). To book you into the next viewing block, please reply with:\n1) Target move-in date\n2) Total occupants\n3) Guarantor or affordability notes (if applicable)\n4) Any pets or accessibility needs\n5) Preferred viewing slots ({{slot1}} or {{slot2}}).',
      },
      {
        label: 'T-24h & T-2h viewing confirmation',
        channel: 'SMS / Email',
        body: 'Reminder: viewing at {{propertyAddress}} on {{viewingDate}} at {{viewingTime}}. Reply YES to confirm your slot or RESCHEDULE so we can release the time.',
      },
      {
        label: 'Property let-agreed redirect',
        channel: 'Email',
        body: 'Hi {{applicantName}}, {{propertyAddress}} has just been agreed. Two similar available properties nearby are {{alt1}} and {{alt2}}. Reply if you would like viewing times for either.',
      },
    ],
    closing: 'Objective scheduling rules filter no-shows while routing every non-standard applicant directly to a negotiator.',
  },

  // ---- Lost leads / cold follow-up (other verticals) ----
  {
    industry: 'recruitment',
    leakCategory: 'lost-leads',
    title: '3-touch cold candidate chase',
    intro:
      'Your #1 leak is cold / unworked leads. Here is the 3-message sequence that re-opens stuck candidates.',
    messages: [
      {
        label: 'Touch 1 (Same day)',
        channel: 'SMS / WhatsApp',
        body: 'Hi {{firstName}}, just saw your application for {{role}}. Are you still open to a quick chat this week, or has something else landed?',
      },
      {
        label: 'Touch 2 (Day 3)',
        channel: 'Email',
        body: 'Subject: Still worth a look?\n\n{{firstName}}, I do not want to chase you if the timing is off. If {{role}} (or something close) is still live, reply "Y" and I will send times. If not, one word is enough: "pass".',
      },
      {
        label: 'Touch 3 (Day 7)',
        channel: 'SMS / Email',
        body: 'Last nudge from me on {{role}}. If you want me to keep you in mind for similar desks, reply "keep me". Otherwise I will close the loop.',
      },
    ],
    closing: 'That is fix number one. The rest of your report maps the next workflows to wire in.',
  },
  {
    industry: 'solar',
    leakCategory: 'lost-leads',
    title: '3-touch abandoned quote recovery',
    intro:
      'Your #1 leak is cold / unworked leads. Here is the 3-message follow-up that restarts stalled quotes.',
    messages: [
      {
        label: 'Touch 1 (24 hours after quote)',
        channel: 'SMS',
        body: 'Hi {{firstName}}, {{advisor}} here from {{company}}. Your solar quote for {{address}} is ready. Any questions on the numbers, or shall we lock a survey slot?',
      },
      {
        label: 'Touch 2 (Day 4)',
        channel: 'Email',
        body: 'Subject: Your quote + one question\n\n{{firstName}}, most homeowners stall on one of three things: roof complexity, grant paperwork, or cashflow timing. Which one is yours? Reply with 1, 2, or 3.',
      },
      {
        label: 'Touch 3 (Day 10)',
        channel: 'SMS / WhatsApp',
        body: 'Last check-in on the {{systemSize}}kW quote. Prices and grant windows move. Want me to hold the proposal open another week, or close the file?',
      },
    ],
    closing: 'That is fix number one. The rest of your report ranks the next workflows by impact.',
  },
  {
    industry: 'marketing',
    leakCategory: 'lost-leads',
    title: '3-touch proposal chase',
    intro:
      'Your #1 leak is cold / unworked leads. Here is the 3-message sequence that restarts stuck proposals.',
    messages: [
      {
        label: 'Touch 1 (48 hours after send)',
        channel: 'Email',
        body: 'Subject: Quick check on the {{service}} proposal\n\n{{firstName}}, flagged this so it does not die in the inbox. Is the scope clear, or is there one section you would change before we talk timelines?',
      },
      {
        label: 'Touch 2 (Day 5)',
        channel: 'LinkedIn / Email',
        body: 'Still useful: I have capacity to start {{month}} if we lock this week. If budget or timing moved, tell me straight so we can reshape rather than leave the thread open.',
      },
      {
        label: 'Touch 3 (Day 12)',
        channel: 'Email',
        body: 'Subject: Closing the loop\n\nI will archive the {{service}} proposal Friday unless you would like it kept open. Prefer a clean no to a silent maybe.',
      },
    ],
    closing: 'That is fix number one. The other recommendations cover the rest of the pipeline.',
  },
  {
    industry: 'general',
    leakCategory: 'lost-leads',
    title: '3-touch cold lead follow-up',
    intro:
      'Your #1 leak is cold / unworked leads. Here is a 3-message follow-up sequence you can paste straight in.',
    messages: [
      {
        label: 'Touch 1 (Within 1 hour)',
        channel: 'SMS or email',
        body: 'Hi {{firstName}}, thanks for reaching out. I have two slots this week for a quick call. Prefer Tue or Thu?',
      },
      {
        label: 'Touch 2 (Day 3)',
        channel: 'Email',
        body: 'Subject: Still the right time?\n\n{{firstName}}, checking in on your enquiry about {{offer}}. If the timing shifted, reply "later" and I will park it. If you are ready, pick a time: {{bookingLink}}',
      },
      {
        label: 'Touch 3 (Day 8)',
        channel: 'SMS / Email',
        body: 'Last note from me so I do not become noise. Want me to leave the door open on {{offer}}, or close the file?',
      },
    ],
    closing: 'That is fix number one. Use the 15-minute walkthrough to map the rest.',
  },

  // ---- Slow response ----
  {
    industry: 'recruitment',
    leakCategory: 'response',
    title: 'Missed-call recovery script',
    intro: 'Your #1 leak is slow response. Fire this same-hour sequence when a call is missed.',
    messages: [
      {
        label: 'Instant SMS (auto)',
        channel: 'SMS',
        body: 'Hi {{firstName}}, sorry I just missed you. Text a preferred time today or tomorrow and I will call you back within the hour.',
      },
      {
        label: '15-min email backup',
        channel: 'Email',
        body: 'Subject: Just missed your call\n\n{{firstName}}, saw the missed call. If this is about {{roleOrClient}}, reply with a window and I will prioritise it.',
      },
      {
        label: 'End-of-day chase',
        channel: 'SMS',
        body: 'Still trying to connect on your earlier call. Two slots left tomorrow: {{slot1}} or {{slot2}}. Reply 1 or 2.',
      },
    ],
    closing: 'That is fix number one. Wiring this into your phone system runs it without manual chasing.',
  },
  {
    industry: 'solar',
    leakCategory: 'response',
    title: 'Speed-to-lead auto-reply pack',
    intro: 'Your #1 leak is slow response. Use this first-hour capture pack to stop paid or franchise leads going cold.',
    messages: [
      {
        label: 'Instant web form reply',
        channel: 'SMS + Email',
        body: 'Thanks {{firstName}}, we got your solar enquiry for {{postcode}}. A survey coordinator will call within 2 hours (business hours). Meanwhile, roof age + annual bill helps us prep: reply here.',
      },
      {
        label: 'If no connect in 2h',
        channel: 'SMS',
        body: '{{firstName}}, tried reaching you. Prefer a call at {{slot1}} or {{slot2}}? Reply 1 or 2 and we will lock it.',
      },
      {
        label: 'Evening safety net',
        channel: 'Email',
        body: 'Subject: We tried to reach you\n\nYou enquired about solar earlier. Book any remaining slot here: {{bookingLink}}.',
      },
    ],
    closing: 'That is fix number one. The rest of your report covers quoting and survey prep.',
  },
  {
    industry: 'marketing',
    leakCategory: 'response',
    title: 'Inbound lead SLA pack',
    intro: 'Your #1 leak is slow response. Use this same-day SLA pack so every inbound enquiry gets handled.',
    messages: [
      {
        label: 'Instant ack',
        channel: 'Email',
        body: 'Subject: Got it, next step\n\n{{firstName}}, thanks for the note on {{service}}. I have assigned you to {{owner}}. Expect a reply within 4 business hours with times or one clarifying question.',
      },
      {
        label: 'If owner silent at 3h',
        channel: 'Internal + client SMS',
        body: 'Client-facing: "Still on it. {{owner}} is finishing a deliverable and will send times before EOD." Internal: alert backup owner.',
      },
      {
        label: 'Close-of-day recover',
        channel: 'Email',
        body: 'Subject: Two times tomorrow\n\n{{firstName}}, offered {{slot1}} or {{slot2}}. If neither works, send three windows and we will match.',
      },
    ],
    closing: 'That is fix number one. The other recommendations cover onboarding and reporting.',
  },
  {
    industry: 'general',
    leakCategory: 'response',
    title: 'Speed-to-lead recovery pack',
    intro: 'Your #1 leak is slow response. Here is a same-hour recovery sequence.',
    messages: [
      {
        label: 'Instant miss',
        channel: 'SMS',
        body: 'Hi {{firstName}}, just missed you. Text a good time and I will call back within the hour.',
      },
      {
        label: '60-minute email',
        channel: 'Email',
        body: 'Subject: Following up on your enquiry\n\n{{firstName}}, happy to help with {{offer}}. Book here {{bookingLink}} or reply with two times that work.',
      },
      {
        label: 'Same-day close',
        channel: 'SMS',
        body: 'Last try today. Want me to hold a slot tomorrow morning or afternoon?',
      },
    ],
    closing: 'That is fix number one. Book a 15-minute walkthrough to map the rest.',
  },

  // ---- Follow-up leakage ----
  {
    industry: 'recruitment',
    leakCategory: 'followup',
    title: 'Client update cadence',
    intro: 'Your #1 leak is follow-up leakage. Here is a lightweight client-update cadence that stops manual chasing.',
    messages: [
      {
        label: 'Day 0 after shortlist',
        channel: 'Email',
        body: 'Subject: Shortlist + next checkpoints\n\n{{client}}, sending the {{role}} shortlist. You will get a progress pulse every 72h until first interviews are booked, even if the update is "still sourcing".',
      },
      {
        label: '72h pulse',
        channel: 'Email / WhatsApp',
        body: 'Quick pulse on {{role}}: {{n}} candidates in play, {{n2}} interviews requested, blockers: {{blockerOrNone}}. Need anything from your side?',
      },
      {
        label: 'Stalled interview nudge',
        channel: 'Email',
        body: 'Strong candidates go cold after 5 quiet days. Can we lock feedback on {{name}} by {{date}} so we protect the process?',
      },
    ],
    closing: 'That is fix number one. Systemising the rest of the desk comes next.',
  },
  {
    industry: 'solar',
    leakCategory: 'followup',
    title: 'Quote chase ladder',
    intro: 'Your #1 leak is follow-up leakage. Paste this quote chase ladder into your CRM.',
    messages: [
      {
        label: 'Day 2',
        channel: 'SMS',
        body: 'Hi {{firstName}}, any questions after looking at the solar quote? Happy to walk the bill savings line-by-line for 10 mins.',
      },
      {
        label: 'Day 6',
        channel: 'Email',
        body: 'Subject: Grant timing vs install slot\n\n{{firstName}}, install calendar is filling for {{month}}. If we start paperwork this week, we protect your preferred window. Reply YES for a 15-min grant walkthrough.',
      },
      {
        label: 'Day 14',
        channel: 'SMS',
        body: 'Closing the loop on the quote unless you want it extended. Reply HOLD or CLOSE.',
      },
    ],
    closing: 'That is fix number one. The rest of your report tightens survey to install.',
  },
  {
    industry: 'marketing',
    leakCategory: 'followup',
    title: 'Nurture without the newsletter graveyard',
    intro: 'Your #1 leak is follow-up leakage. Here is a 3-touch nurture that stays direct.',
    messages: [
      {
        label: 'Touch 1',
        channel: 'Email',
        body: 'Subject: The metric we fix first\n\n{{firstName}}, most {{industry}} teams we speak with are leaking on {{pain}}. Here is the 1-page breakdown we use [link].',
      },
      {
        label: 'Touch 2',
        channel: 'Email',
        body: 'Subject: 12-minute walkthrough\n\nIf useful, I can show how {{pain}} shows up in your funnel with a screen-share: {{bookingLink}}',
      },
      {
        label: 'Touch 3',
        channel: 'Email',
        body: 'Subject: Parking this\n\nI will stop the sequence so I am not noise. If {{quarter}} opens up, reply "later" and I will check in then.',
      },
    ],
    closing: 'That is fix number one. Sequencing the rest of delivery comes next.',
  },
  {
    industry: 'general',
    leakCategory: 'followup',
    title: 'Simple multi-touch ladder',
    intro: 'Your #1 leak is follow-up leakage. Here is a 3-touch ladder anyone on the team can run.',
    messages: [
      {
        label: 'Day 1',
        channel: 'SMS / Email',
        body: 'Hi {{firstName}}, following up on {{topic}}. Useful to continue, or bad timing?',
      },
      {
        label: 'Day 4',
        channel: 'Email',
        body: 'Subject: One question\n\nWhat is the one thing that would make {{offer}} an easy yes or an easy no?',
      },
      {
        label: 'Day 10',
        channel: 'SMS',
        body: 'Closing the loop unless you want a reminder next month. Reply YES / NO / NEXT MONTH.',
      },
    ],
    closing: 'That is fix number one. Book a 15-minute walkthrough to map the rest.',
  },

  // ---- Referrals ----
  {
    industry: 'recruitment',
    leakCategory: 'referrals',
    title: 'Post-placement referral ask',
    intro: 'Your #1 leak is the missing referral channel. Here is a placement-day referral sequence.',
    messages: [
      {
        label: 'Day 7 after start',
        channel: 'Email / SMS',
        body: 'Hi {{firstName}}, week one in. Glad it is landing. Who else in your network is quietly open to a move this quarter? Happy to be discreet.',
      },
      {
        label: 'Day 30',
        channel: 'Email',
        body: 'Subject: One introduction?\n\nIf onboarding still feels good, a single intro to a peer who would value the same process is the most useful thank-you we can ask for.',
      },
      {
        label: 'Client side day 14',
        channel: 'Email',
        body: '{{hiringManager}}, how is {{candidate}} settling? If the fill felt smooth, which other desks are stretched right now?',
      },
    ],
    closing: 'That is fix number one. Building it into every placement keeps referrals steady.',
  },
  {
    industry: 'solar',
    leakCategory: 'referrals',
    title: 'Neighbour referral pack',
    intro: 'Your #1 leak is the missing referral channel. Here is a post-install neighbour pack.',
    messages: [
      {
        label: 'Install day +2',
        channel: 'SMS',
        body: 'Hi {{firstName}}, system is live. If a neighbour asks what you paid or saved, send them this link: {{referralLink}}',
      },
      {
        label: 'Day 14 review + refer',
        channel: 'Email',
        body: 'Subject: Quick review + neighbour note\n\nIf you have 30 seconds, a Google review helps local homeowners compare options. Separately, every successful neighbour install credits you {{incentive}}.',
      },
      {
        label: 'Day 45 production share',
        channel: 'SMS',
        body: 'Your system produced ~{{kwh}} so far. Know a neighbour with a similar roof? Forward this and we will honour the referral rate.',
      },
    ],
    closing: 'That is fix number one. Automating the channel is the rest of the build.',
  },
  {
    industry: 'marketing',
    leakCategory: 'referrals',
    title: 'Client intro ask',
    intro: 'Your #1 leak is the missing referral channel. Here is a retainer-friendly intro ask.',
    messages: [
      {
        label: 'After a win',
        channel: 'Email',
        body: 'Subject: Small ask after {{win}}\n\n{{firstName}}, pleased {{result}} landed. If a peer founder is fighting the same bottleneck, open to a warm intro? Founder-to-founder, no hard sell.',
      },
      {
        label: 'QBR closer',
        channel: 'Meeting + email follow',
        body: 'In the room: "Who else should be getting numbers like these?" After: send a 3-bullet blurb they can forward verbatim.',
      },
      {
        label: 'Partner reciprocal',
        channel: 'Email',
        body: 'We send qualified {{adjacentService}} intros your way when we see the fit. Want a monthly swap list?',
      },
    ],
    closing: 'That is fix number one. Systemising client check-ins keeps referrals flowing.',
  },
  {
    industry: 'general',
    leakCategory: 'referrals',
    title: 'Simple referral ask',
    intro: 'Your #1 leak is the missing referral channel. Here is a clean 3-step ask.',
    messages: [
      {
        label: 'After delivery win',
        channel: 'Email / SMS',
        body: 'Glad {{result}} landed. Who else should hear how we did it? One name is enough.',
      },
      {
        label: 'Make it easy',
        channel: 'Email',
        body: 'Here is a 3-line blurb you can forward: "{{blurb}}". Or I can send an intro email directly if you prefer.',
      },
      {
        label: 'Thank + close',
        channel: 'SMS',
        body: 'Thanks for the intro to {{name}}. I will keep you posted and stay respectful of your relationship.',
      },
    ],
    closing: 'That is fix number one. Book a 15-minute walkthrough to map the rest.',
  },

  // ---- Admin ----
  {
    industry: 'recruitment',
    leakCategory: 'admin',
    title: 'Interview logistics checklist',
    intro: 'Your #1 leak is repetitive admin labour. Use this interview logistics checklist to cut back-and-forth.',
    messages: [
      {
        label: 'On interview booked',
        channel: 'Email (auto)',
        body: 'Hi {{candidate}}, confirmed {{datetime}} with {{client}} via {{videoOrSite}}. Join link: {{link}}. Reschedule: {{rescheduleLink}}. Reply CONFIRM.',
      },
      {
        label: 'T-24h',
        channel: 'SMS',
        body: 'Reminder: interview tomorrow {{time}} with {{client}}. Still good? Reply YES / NEED MOVE.',
      },
      {
        label: 'T+2h feedback ask',
        channel: 'Email to client',
        body: 'Feedback on {{candidate}}? One-liner is enough: Strong yes / Maybe / No + reason. Stops the chase cycle.',
      },
    ],
    closing: 'That is fix number one. Wiring the desk so this runs automatically comes next.',
  },
  {
    industry: 'solar',
    leakCategory: 'admin',
    title: 'Paperwork chase mini-runbook',
    intro: 'Your #1 leak is repetitive admin labour. Here is a grant and paperwork chase runbook.',
    messages: [
      {
        label: 'Docs request',
        channel: 'Email + SMS',
        body: 'To lock your install we still need: (1) bill photo (2) MPRN / meter (3) roof photos. Upload here: {{link}}. Most people finish in 6 minutes.',
      },
      {
        label: 'Day 3 missing docs',
        channel: 'SMS',
        body: 'Still missing {{missingItem}}. Want a 5-min call to capture it together?',
      },
      {
        label: 'Internal SLA',
        channel: 'Ops note',
        body: 'If docs are incomplete after 5 days, auto-pause quote validity and notify the owner so dead jobs stop clogging the board.',
      },
    ],
    closing: 'That is fix number one. Full grant automation is covered in the roadmap.',
  },
  {
    industry: 'marketing',
    leakCategory: 'admin',
    title: 'Reporting day runbook',
    intro: 'Your #1 leak is repetitive admin labour. Here is a reporting-day runbook that stops Sunday-night heroics.',
    messages: [
      {
        label: 'T-2 days',
        channel: 'Internal checklist',
        body: 'Pull numbers once into the source sheet and lock it. No one edits live slides from five tabs.',
      },
      {
        label: 'Client send',
        channel: 'Email template',
        body: 'Subject: {{month}} performance (3 decisions)\n\n1) What worked 2) What did not 3) What we change next month. Deck + 4-line summary attached.',
      },
      {
        label: 'Async Q&A',
        channel: 'Email / Loom',
        body: 'Questions? Reply in-thread or book 15 mins. We do not re-run the whole deck live unless numbers moved.',
      },
    ],
    closing: 'That is fix number one. Automating the data feed into the deck comes next.',
  },
  {
    industry: 'general',
    leakCategory: 'admin',
    title: 'Admin batching starter',
    intro: 'Your #1 leak is repetitive admin labour. Here is a batching starter pack.',
    messages: [
      {
        label: 'Daily 25-min admin block',
        channel: 'Calendar',
        body: 'One protected block: clear critical threads only, update stages, send outstanding quotes.',
      },
      {
        label: 'Status template',
        channel: 'Email / CRM note',
        body: 'Stage | Last touch | Next action | Owner | Blocker. Paste on every live job Friday.',
      },
      {
        label: 'Stop-doing list',
        channel: 'Team note',
        body: 'Anything done 3x this week by hand gets a template or workflow, or it stays expensive forever.',
      },
    ],
    closing: 'That is fix number one. Book a 15-minute walkthrough to map the rest.',
  },
];

/**
 * Pick the free fix for this report: top leak category x industry, with general fallback.
 * @param {string} industryId
 * @param {string} leakCategoryId
 * @returns {FreeFix | null}
 */
export function pickFreeFix(industryId, leakCategoryId) {
  const industry = industryId || 'general';
  const cat = leakCategoryId || 'lost-leads';
  return (
    FREE_FIXES.find((f) => f.industry === industry && f.leakCategory === cat) ||
    FREE_FIXES.find((f) => f.industry === 'general' && f.leakCategory === cat) ||
    FREE_FIXES.find((f) => f.industry === industry && f.leakCategory === 'lost-leads') ||
    FREE_FIXES.find((f) => f.industry === 'general' && f.leakCategory === 'lost-leads') ||
    null
  );
}

/** Return all free-fix templates for a given industry (used to expose all 5 property templates). */
export function getFreeFixesForIndustry(industryId) {
  return FREE_FIXES.filter((f) => f.industry === industryId);
}
