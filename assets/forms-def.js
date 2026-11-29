/* LYPZA engagement documents as fillable forms.
   Source: delivery-kit templates 01-12, DOCUMENT_CONTROL and DOMAIN_MAP.
   The app adds client, engagement, document ID, version, date, prepared by
   and status to every form; they are not repeated here.
   File names follow LZ-{client_code}-{yynn}-{docType}-v{version}_{Short-Title}.{ext}. */
(function () {
  'use strict';

  function signOff() {
    return {
      title: 'Sign-off',
      note: 'The client signs here. The LYPZA signature is added automatically.',
      fields: [
        { id: 'client_signatory_name', label: 'Client signatory name', type: 'text', required: true },
        { id: 'client_signatory_title', label: 'Client signatory title', type: 'text', required: true },
        { id: 'client_sign_date', label: 'Client signature date', type: 'date' }
      ]
    };
  }

  function listTable(id, label, help) {
    var f = { id: id, label: label, type: 'table', rows: 3,
      columns: [{ id: 'item', label: 'Item', type: 'text' }] };
    if (help) { f.help = help; }
    return f;
  }

  var YES_NO = ['Yes', 'No'];
  var DOMAIN_LABELS = ['Design and digital delivery', 'Cyber GRC', 'Data and responsible AI'];
  var STATE = ['On track', 'At risk', 'Off track'];

  window.LZ_DOMAINS = [
    { code: 'DDD', label: 'Design and digital delivery' },
    { code: 'GRC', label: 'Cyber GRC' },
    { code: 'DRA', label: 'Data and responsible AI' },
    { code: 'TRN', label: 'Training (no single domain)' },
    { code: 'ADV', label: 'Executive advisory (no single domain)' }
  ];

  window.LZ_FILE_PATTERN = 'LZ-{client_code}-{yynn}-{code}-v{version}_{Short-Title}.{ext}';
  window.LZ_FOLDER_PATTERN = 'LZ-{client_code}-{yynn}_{DOMAIN}_{short-name}';

  window.LZ_FORMS = [
    /* 01 ------------------------------------------------------------ */
    { key: 'intake', num: '01', title: 'Intake Form', short: 'Intake',
      folder: '01_Intake', docType: 'INT', classification: 'Client confidential',
      purpose: 'Records who the client is, what they need and whether LYPZA is the right fit, before or during the 30-minute discovery call.',
      sections: [
        { title: '1. Contact and organization', fields: [
          { id: 'organization', label: 'Organization', type: 'text', required: true },
          { id: 'sector', label: 'Sector', type: 'select', options: ['Commercial', 'Municipal', 'Nonprofit', 'Education'] },
          { id: 'primary_contact', label: 'Primary contact and title', type: 'text', required: true },
          { id: 'contact_email', label: 'Email', type: 'email' },
          { id: 'decision_maker', label: 'Decision maker, if different', type: 'text' },
          { id: 'found_lypza', label: 'How you found LYPZA', type: 'select', options: ['Website', 'Referral', 'Event', 'Article', 'Other'] }
        ] },
        { title: '2. The need', fields: [
          { id: 'prompt_now', label: 'What prompted you to reach out now?', type: 'textarea' },
          { id: 'decision_supported', label: 'What decision or outcome must this work support?', type: 'textarea' },
          { id: 'if_nothing_changes', label: 'What happens if nothing changes in the next 6 months?', type: 'textarea' },
          { id: 'readiness_check', label: 'Readiness Check completed?', type: 'radio', options: YES_NO },
          { id: 'readiness_score', label: 'Readiness Check score', type: 'number', help: 'Only if the Readiness Check was completed.' }
        ] },
        { title: '3. Service line', note: 'Tick the line that fits best. The discovery call confirms it.', fields: [
          { id: 'service_line', label: 'Service line', type: 'radio', options: [
            'AEC Data & Digital Twins (AEC Data Workflow-Fit Assessment, 6 weeks)',
            'Cyber GRC (Cyber GRC Readiness Assessment, 4 weeks)',
            'Data & Responsible AI (Data Fitness Assessment, 4 weeks, or DCAMM Accountability Review, 8 weeks)',
            'Training (1-day intensive or 5-day cohort)',
            'Executive Advisory (Monthly retainer, 3-month minimum)'
          ] }
        ] },
        { title: '4. Scope signals', fields: [
          { id: 'in_scope_units', label: 'Teams, sites or systems in scope', type: 'textarea' },
          { id: 'data_sources_tools', label: 'Data sources or tools in use', type: 'textarea' },
          { id: 'frameworks_in_use', label: 'Frameworks already in use (NIST CSF, ISO 27001, SOC 2, ISO 19650, other)', type: 'text' },
          { id: 'known_deadline', label: 'Known deadline, audit or board date', type: 'text' },
          { id: 'budget_range', label: 'Budget range approved or expected', type: 'text' },
          { id: 'procurement_route', label: 'Procurement route (PO, contract vehicle, card)', type: 'text' }
        ] },
        { title: '5. Fit check (LYPZA completes)', fields: [
          { id: 'fit_commercial_municipal', label: 'Commercial or municipal client', type: 'radio', options: YES_NO },
          { id: 'fit_commercial_municipal_note', label: 'Note', type: 'text' },
          { id: 'fit_exclusions', label: "Outside LYPZA's exclusions (no penetration testing, no managed security operations, no federal or defense work)", type: 'radio', options: YES_NO },
          { id: 'fit_exclusions_note', label: 'Note', type: 'text' },
          { id: 'fit_named_decision', label: 'A named decision the work will support', type: 'radio', options: YES_NO },
          { id: 'fit_named_decision_note', label: 'Note', type: 'text' },
          { id: 'fit_sponsor_authority', label: 'A sponsor with authority to accept deliverables', type: 'radio', options: YES_NO },
          { id: 'fit_sponsor_authority_note', label: 'Note', type: 'text' },
          { id: 'fit_conflict_check', label: 'Conflict of interest check clear', type: 'radio', options: YES_NO },
          { id: 'fit_conflict_check_note', label: 'Note', type: 'text' },
          { id: 'next_step', label: 'Next step', type: 'radio', options: ['Discovery questionnaire', 'Proposal', 'Referral elsewhere', 'Decline'] }
        ] }
      ] },

    /* 02 ------------------------------------------------------------ */
    { key: 'discovery', num: '02', title: 'Discovery Record', short: 'Discovery',
      folder: '01_Intake', docType: 'DSC', classification: 'Client confidential',
      purpose: 'Captures what the discovery session found, to feed the proposal and the statement of work.',
      sections: [
        { title: '1. Session', fields: [
          { id: 'session_date_length', label: 'Date and length', type: 'text' },
          { id: 'attendees', label: 'Attendees (name, role)', type: 'table', rows: 3, columns: [
            { id: 'name', label: 'Name', type: 'text' },
            { id: 'role', label: 'Role', type: 'text' }
          ] },
          { id: 'domain', label: 'Domain', type: 'select', options: ['Digital delivery and AEC data', 'Cyber GRC', 'Data and responsible AI'] }
        ] },
        { title: '2. Current state', fields: [
          { id: 'workflow_today', label: 'Describe the workflow or system as it runs today.', type: 'textarea' },
          { id: 'where_stalls', label: 'Where does work stall, repeat or fail?', type: 'textarea' },
          { id: 'what_matters', label: 'Which data, documents or controls matter most?', type: 'textarea' },
          { id: 'owners_users', label: 'Who owns them, and who uses them?', type: 'textarea' },
          { id: 'tried_already', label: 'What has been tried already?', type: 'textarea' }
        ] },
        { title: '3. Domain questions', note: 'Answer the questions for the domain of this engagement. Leave the others blank.', fields: [
          { id: 'ddd_standards', label: 'Digital delivery and AEC data: Which model, document and data standards do project teams follow?', type: 'textarea' },
          { id: 'ddd_handovers', label: 'Digital delivery and AEC data: Where do handovers between design, construction and operations lose data?', type: 'textarea' },
          { id: 'ddd_record_of_truth', label: 'Digital delivery and AEC data: Which tools hold the asset record of truth?', type: 'textarea' },
          { id: 'grc_driver', label: 'Cyber GRC: Which framework or customer demand drives the work (NIST CSF 2.0, ISO 27001, SOC 2)?', type: 'textarea' },
          { id: 'grc_existing', label: 'Cyber GRC: Which policies, risk register and evidence exist today?', type: 'textarea' },
          { id: 'grc_next_audit', label: 'Cyber GRC: When is the next audit, renewal or customer questionnaire due?', type: 'textarea' },
          { id: 'dra_decisions', label: 'Data and responsible AI: Which decisions rely on data or model output today?', type: 'textarea' },
          { id: 'dra_signoff', label: 'Data and responsible AI: Who signs off on a model before it reaches people?', type: 'textarea' },
          { id: 'dra_quality', label: 'Data and responsible AI: Where do data quality issues show up first?', type: 'textarea' }
        ] },
        { title: '4. Success and constraints', fields: [
          { id: 'success_90_days', label: 'What does success look like in 90 days?', type: 'textarea' },
          { id: 'sponsor_measures', label: 'Measures the sponsor will judge by', type: 'textarea' },
          { id: 'constraints', label: 'Constraints (budget, access, union, privacy, timing)', type: 'textarea' },
          { id: 'client_risks', label: 'Risks the client already sees', type: 'textarea' }
        ] },
        { title: '5. Recommendation', fields: [
          { id: 'recommended_offer', label: 'Recommended offer', type: 'text' },
          { id: 'recommended_length', label: 'Recommended length', type: 'text' },
          { id: 'open_questions', label: 'Open questions before the proposal', type: 'textarea' },
          { id: 'proposal_due', label: 'Proposal due date', type: 'date' }
        ] }
      ] },

    /* 03 ------------------------------------------------------------ */
    { key: 'sow', num: '03', title: 'Proposal and Statement of Work', short: 'Proposal/SOW',
      folder: '02_Proposal-Contract', docType: 'SOW', classification: 'Client confidential',
      purpose: 'States what LYPZA will do, what the client receives, how long it takes and what it costs.',
      sections: [
        { title: '1. The problem', fields: [
          { id: 'problem_statement', label: 'The problem', type: 'textarea', required: true },
          { id: 'cost_of_problem', label: 'What it costs you today', type: 'textarea' }
        ] },
        { title: '2. Objectives', fields: [
          { id: 'objectives', label: 'Objectives', type: 'table', rows: 3, columns: [
            { id: 'objective', label: 'Objective', type: 'text' },
            { id: 'measure', label: 'How we measure it', type: 'text' }
          ] }
        ] },
        { title: '3. Approach', fields: [
          { id: 'practice_domain', label: 'Practice domain', type: 'select', options: DOMAIN_LABELS, required: true },
          { id: 'engagement_path', label: 'Engagement path', type: 'select', options: ['Discovery call', 'Assessment', 'Program build', 'Advisory retainer'] },
          { id: 'weeks_mobilize', label: 'Weeks, phase 1. Mobilize (kickoff, access, stakeholder interviews)', type: 'text' },
          { id: 'weeks_assess', label: 'Weeks, phase 2. Assess (evidence review, workshops, analysis)', type: 'text' },
          { id: 'weeks_recommend', label: 'Weeks, phase 3. Recommend (options, roadmap, readout)', type: 'text' }
        ] },
        { title: '4. Deliverables', fields: [
          { id: 'deliverables', label: 'Deliverables', type: 'table', rows: 3, columns: [
            { id: 'id', label: 'ID', type: 'text' },
            { id: 'deliverable', label: 'Deliverable', type: 'text' },
            { id: 'format', label: 'Format', type: 'text' },
            { id: 'acceptance_test', label: 'Acceptance test', type: 'text' }
          ] }
        ] },
        { title: '5. Scope', note: 'Work not named in section 4 is out of scope. A change request covers anything new.', fields: [
          listTable('in_scope', 'In scope'),
          listTable('out_of_scope', 'Out of scope')
        ] },
        { title: '7. Fees and terms', note: 'Travel is billed at cost, pre-approved, as incurred. Invoices are due net 15. The proposal holds for 30 days.', fields: [
          { id: 'fees', label: 'Fees', type: 'table', rows: 1, columns: [
            { id: 'item', label: 'Item', type: 'text' },
            { id: 'basis', label: 'Basis', type: 'text' },
            { id: 'amount', label: 'Amount (USD)', type: 'money' }
          ] },
          { id: 'hourly_rate', label: 'Time and materials hourly rate (USD)', type: 'money', value: '300',
            help: 'Used against a written estimate. LYPZA notifies the client at 80% of the estimate.' }
        ] },
        { title: '8. Assumptions and risks', fields: [
          { id: 'assumptions', label: 'Assumptions', type: 'table', rows: 1, columns: [
            { id: 'assumption', label: 'Assumption', type: 'text' },
            { id: 'if_it_fails', label: 'If it fails', type: 'text' }
          ] }
        ] },
        signOff()
      ] },

    /* 04 ------------------------------------------------------------ */
    { key: 'msa', num: '04', title: 'Master Services Agreement and Mutual NDA', short: 'MSA/NDA',
      folder: '02_Proposal-Contract', docType: 'MSA', classification: 'Client confidential',
      purpose: 'Sets the terms that govern every statement of work between the client and Lypza LLC.',
      sections: [
        { title: 'Parties and law', note: 'The agreement text is fixed. Have the client\u2019s counsel review it before signing.', fields: [
          { id: 'client_legal_name', label: 'Client legal name', type: 'text', required: true },
          { id: 'governing_law', label: 'Governing law', type: 'text', required: true }
        ] },
        signOff()
      ] },

    /* 05 ------------------------------------------------------------ */
    { key: 'kickoff', num: '05', title: 'Kickoff Record', short: 'Kickoff',
      folder: '03_Delivery/Status', docType: 'KCK', classification: 'Client confidential',
      purpose: 'Records who attended the kickoff, the confirmed objectives, the working rhythm and the first actions.',
      sections: [
        { title: '1. Attendees', note: 'The LYPZA engagement lead is listed automatically.', fields: [
          { id: 'attendees', label: 'Attendees', type: 'table', rows: 2, columns: [
            { id: 'name', label: 'Name', type: 'text' },
            { id: 'role', label: 'Role', type: 'text' },
            { id: 'organization', label: 'Organization', type: 'text' }
          ] }
        ] },
        { title: '2. Confirmed objectives', fields: [
          { id: 'objectives', label: 'Confirmed objectives', type: 'table', rows: 2, columns: [
            { id: 'objective', label: 'Objective', type: 'text' }
          ] }
        ] },
        { title: '3. Working rhythm', note: 'Escalation path: lead, then sponsor, within two business days. Shared workspace: portal.lypza.com.', fields: [
          { id: 'status_weekday', label: 'Status report day (by email)', type: 'select', options: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'] },
          { id: 'working_session_cadence', label: 'Working session', type: 'text' }
        ] },
        { title: '4. Access and evidence requests', fields: [
          { id: 'requests', label: 'Requests', type: 'table', rows: 3, columns: [
            { id: 'request', label: 'Request', type: 'text' },
            { id: 'owner', label: 'Owner', type: 'text' },
            { id: 'due', label: 'Due', type: 'date' }
          ] }
        ] },
        { title: '5. Milestones', fields: [
          { id: 'milestone_kickoff', label: 'Kickoff', type: 'date' },
          { id: 'milestone_findings', label: 'Working findings', type: 'date' },
          { id: 'milestone_readout', label: 'Final readout', type: 'date' }
        ] },
        { title: '6. First risks and decisions', note: 'Log each item in the RAID log with an ID.', fields: [
          { id: 'first_risks_decisions', label: 'First risks and decisions', type: 'textarea' }
        ] },
        { title: '7. Actions', fields: [
          { id: 'actions', label: 'Actions', type: 'table', rows: 3, columns: [
            { id: 'id', label: '#', type: 'text' },
            { id: 'action', label: 'Action', type: 'text' },
            { id: 'owner', label: 'Owner', type: 'text' },
            { id: 'due', label: 'Due', type: 'date' }
          ] }
        ] }
      ] },

    /* 06 ------------------------------------------------------------ */
    { key: 'status', num: '06', title: 'Status Report', short: 'Status',
      folder: '03_Delivery/Status', docType: 'STA', classification: 'Client confidential',
      purpose: 'A one-page weekly report that leads with the overall state of the engagement.',
      sections: [
        { title: 'Report', fields: [
          { id: 'week', label: 'Week', type: 'number', required: true }
        ] },
        { title: '1. Overall', fields: [
          { id: 'schedule_state', label: 'Schedule', type: 'select', options: STATE },
          { id: 'schedule_note', label: 'Schedule note', type: 'text' },
          { id: 'scope_state', label: 'Scope', type: 'select', options: STATE },
          { id: 'scope_note', label: 'Scope note', type: 'text' },
          { id: 'budget_state', label: 'Budget', type: 'select', options: STATE },
          { id: 'budget_note', label: 'Budget note', type: 'text' }
        ] },
        { title: '2. Done this week', fields: [ listTable('done_this_week', 'Done this week') ] },
        { title: '3. Next week', fields: [ listTable('next_week', 'Next week') ] },
        { title: '4. Decisions needed', fields: [
          { id: 'decisions', label: 'Decisions needed', type: 'table', rows: 2, columns: [
            { id: 'id', label: 'ID', type: 'text' },
            { id: 'decision', label: 'Decision', type: 'text' },
            { id: 'owner', label: 'Owner', type: 'text' },
            { id: 'needed_by', label: 'Needed by', type: 'date' }
          ] }
        ] },
        { title: '5. Top risks and issues', fields: [
          { id: 'risks', label: 'Top risks and issues', type: 'table', rows: 3, columns: [
            { id: 'id', label: 'ID', type: 'text' },
            { id: 'item', label: 'Item', type: 'text' },
            { id: 'rating', label: 'Rating', type: 'select', options: ['H', 'M', 'L'] },
            { id: 'response', label: 'Response', type: 'text' }
          ] }
        ] },
        { title: '6. Hours or budget used', fields: [
          { id: 'used', label: 'Used', type: 'number' },
          { id: 'estimate', label: 'Of estimate', type: 'number' },
          { id: 'percent_used', label: 'Percent used', type: 'number' }
        ] }
      ] },

    /* 07 ------------------------------------------------------------ */
    { key: 'change', num: '07', title: 'Change Request', short: 'Change Request',
      folder: '03_Delivery/Change-Requests', docType: 'CR', classification: 'Client confidential',
      purpose: 'Records any work outside the signed statement of work; nothing changes until both parties sign.',
      sections: [
        { title: '1. The change', fields: [
          { id: 'cr_number', label: 'Change request number (CR-n)', type: 'text', required: true },
          { id: 'requested_by', label: 'Requested by', type: 'text' },
          { id: 'date_raised', label: 'Date raised', type: 'date' },
          { id: 'description', label: 'Description', type: 'textarea', required: true },
          { id: 'reason', label: 'Reason', type: 'textarea' }
        ] },
        { title: '2. Impact', fields: [
          { id: 'scope_impact', label: 'Scope', type: 'textarea' },
          { id: 'schedule_impact', label: 'Schedule', type: 'textarea' },
          { id: 'fee_basis', label: 'Fees', type: 'radio', options: ['Fixed add-on', 'Hourly against an estimate'] },
          { id: 'fixed_amount', label: 'Fixed add-on (USD)', type: 'money' },
          { id: 'hourly_rate', label: 'Hourly rate (USD)', type: 'money', value: '300' },
          { id: 'estimate_hours', label: 'Estimate (hours)', type: 'number' },
          { id: 'risk_impact', label: 'Risk', type: 'textarea' }
        ] },
        { title: '3. Options', note: '1. Approve as described. 2. Approve a reduced version. 3. Decline: work continues on the current statement of work.', fields: [
          { id: 'reduced_version', label: 'Reduced version (option 2)', type: 'textarea' }
        ] },
        { title: '4. Decision', fields: [
          { id: 'decision', label: 'Decision', type: 'radio', options: ['Approved', 'Declined'] },
          { id: 'raid_decision_id', label: 'Recorded in the RAID log as (D-n)', type: 'text' }
        ] },
        signOff()
      ] },

    /* 08 ------------------------------------------------------------ */
    { key: 'raid', num: '08', title: 'RAID Log', short: 'RAID',
      folder: '03_Delivery/RAID', docType: 'RAID', classification: 'Client confidential',
      purpose: 'One log per engagement of risks, assumptions, issues and decisions; every item keeps its ID for life.',
      sections: [
        { title: 'Risks', note: 'Rating is likelihood times impact, each scored 1 to 3. 7 to 9 is high, 4 to 6 medium, 1 to 3 low.', fields: [
          { id: 'risks', label: 'Risks', type: 'table', rows: 3, columns: [
            { id: 'id', label: 'ID', type: 'text' },
            { id: 'risk', label: 'Risk', type: 'text' },
            { id: 'l', label: 'L', type: 'select', options: ['1', '2', '3'] },
            { id: 'i', label: 'I', type: 'select', options: ['1', '2', '3'] },
            { id: 'rating', label: 'Rating', type: 'number' },
            { id: 'owner', label: 'Owner', type: 'text' },
            { id: 'response', label: 'Response', type: 'text' },
            { id: 'status', label: 'Status', type: 'text' }
          ] }
        ] },
        { title: 'Assumptions', fields: [
          { id: 'assumptions', label: 'Assumptions', type: 'table', rows: 3, columns: [
            { id: 'id', label: 'ID', type: 'text' },
            { id: 'assumption', label: 'Assumption', type: 'text' },
            { id: 'owner', label: 'Owner', type: 'text' },
            { id: 'check_by', label: 'Check by', type: 'date' },
            { id: 'status', label: 'Status', type: 'text' }
          ] }
        ] },
        { title: 'Issues', fields: [
          { id: 'issues', label: 'Issues', type: 'table', rows: 3, columns: [
            { id: 'id', label: 'ID', type: 'text' },
            { id: 'issue', label: 'Issue', type: 'text' },
            { id: 'impact', label: 'Impact', type: 'text' },
            { id: 'owner', label: 'Owner', type: 'text' },
            { id: 'due', label: 'Due', type: 'date' },
            { id: 'status', label: 'Status', type: 'text' }
          ] }
        ] },
        { title: 'Decisions', fields: [
          { id: 'decisions', label: 'Decisions', type: 'table', rows: 3, columns: [
            { id: 'id', label: 'ID', type: 'text' },
            { id: 'decision', label: 'Decision', type: 'text' },
            { id: 'made_by', label: 'Made by', type: 'text' },
            { id: 'date', label: 'Date', type: 'date' },
            { id: 'evidence', label: 'Evidence', type: 'text' }
          ] }
        ] }
      ] },

    /* 09 ------------------------------------------------------------ */
    { key: 'acceptance', num: '09', title: 'Deliverable Acceptance', short: 'Acceptance',
      folder: '03_Delivery/Acceptances', docType: 'ACC', classification: 'Client confidential',
      purpose: 'Records the client\u2019s acceptance of a deliverable against the acceptance test in the statement of work.',
      sections: [
        { title: '1. Deliverable', note: 'The client has five business days to accept or list what fails the test. Silence after five business days counts as acceptance.', fields: [
          { id: 'deliverable_id', label: 'Deliverable ID', type: 'text', required: true },
          { id: 'deliverable_name', label: 'Deliverable name', type: 'text', required: true },
          { id: 'version_delivered', label: 'Version delivered', type: 'text' },
          { id: 'date_delivered', label: 'Date delivered', type: 'date' },
          { id: 'acceptance_test', label: 'Acceptance test', type: 'textarea' }
        ] },
        { title: '2. Review', fields: [
          { id: 'criteria', label: 'Review criteria', type: 'table', rows: 2, columns: [
            { id: 'criterion', label: 'Criterion', type: 'text' },
            { id: 'met', label: 'Met', type: 'select', options: YES_NO },
            { id: 'note', label: 'Note', type: 'text' }
          ] }
        ] },
        { title: '3. Outcome', fields: [
          { id: 'outcome', label: 'Outcome', type: 'radio', options: [
            'Accepted as delivered.',
            'Accepted with the minor corrections listed.',
            'Not accepted. The failures are listed above.'
          ] },
          { id: 'corrections_due', label: 'Minor corrections due', type: 'date' },
          { id: 'resubmit_by', label: 'LYPZA resubmits by', type: 'date' }
        ] },
        signOff()
      ] },

    /* 10 ------------------------------------------------------------ */
    { key: 'closeout', num: '10', title: 'Closeout Report', short: 'Closeout',
      folder: '04_Closeout', docType: 'CLS', classification: 'Client confidential',
      purpose: 'Closes the engagement by recording what was delivered against what was promised, and what happens next.',
      sections: [
        { title: '1. Objectives against results', fields: [
          { id: 'objectives', label: 'Objectives against results', type: 'table', rows: 3, columns: [
            { id: 'id', label: '#', type: 'text' },
            { id: 'objective', label: 'Objective', type: 'text' },
            { id: 'result', label: 'Result', type: 'select', options: ['Met', 'Partly', 'Not met'] },
            { id: 'evidence', label: 'Evidence', type: 'text' }
          ] }
        ] },
        { title: '2. Deliverables', fields: [
          { id: 'deliverables', label: 'Deliverables', type: 'table', rows: 3, columns: [
            { id: 'id', label: 'ID', type: 'text' },
            { id: 'deliverable', label: 'Deliverable', type: 'text' },
            { id: 'accepted_on', label: 'Accepted on', type: 'date' }
          ] }
        ] },
        { title: '3. Budget and schedule', fields: [
          { id: 'fees_planned', label: 'Fees, planned (USD)', type: 'money' },
          { id: 'fees_actual', label: 'Fees, actual (USD)', type: 'money' },
          { id: 'end_date_planned', label: 'End date, planned', type: 'date' },
          { id: 'end_date_actual', label: 'End date, actual', type: 'date' },
          { id: 'change_request_count', label: 'Change requests', type: 'number' }
        ] },
        { title: '4. Open items handed over', fields: [
          { id: 'open_items', label: 'Open items handed over', type: 'table', rows: 2, columns: [
            { id: 'id', label: 'ID', type: 'text' },
            { id: 'item', label: 'Item', type: 'text' },
            { id: 'new_owner', label: 'New owner', type: 'text' }
          ] }
        ] },
        { title: '5. Records', fields: [
          { id: 'data_disposal_date', label: 'Client data returned or deleted on', type: 'date', required: true },
          { id: 'data_disposal_ref', label: 'Confirmation reference', type: 'text' },
          { id: 'access_removed_date', label: 'Access to client systems removed on', type: 'date' },
          { id: 'folder_archived', label: 'Engagement folder archived under the retention schedule', type: 'checkbox' }
        ] },
        { title: '6. Next steps', fields: [
          { id: 'next_steps', label: 'Next steps', type: 'textarea' }
        ] },
        signOff()
      ] },

    /* 11 ------------------------------------------------------------ */
    { key: 'retro', num: '11', title: 'Retrospective', short: 'Retrospective',
      folder: '04_Closeout', docType: 'RET', classification: 'Internal',
      purpose: 'Records, within two weeks of closeout, what the practice learned, as facts and not blame.',
      sections: [
        { title: '1. What worked', fields: [ listTable('what_worked', 'What worked') ] },
        { title: '2. What did not', fields: [ listTable('what_did_not', 'What did not') ] },
        { title: '3. What surprised us', fields: [ listTable('what_surprised', 'What surprised us') ] },
        { title: '4. Measures', fields: [
          { id: 'weeks_planned', label: 'Weeks, planned', type: 'number' },
          { id: 'weeks_actual', label: 'Weeks, actual', type: 'number' },
          { id: 'hours_planned', label: 'Hours, planned', type: 'number' },
          { id: 'hours_actual', label: 'Hours, actual', type: 'number' },
          { id: 'review_cycles_planned', label: 'Review cycles per deliverable, planned', type: 'number', value: '1' },
          { id: 'review_cycles_actual', label: 'Review cycles per deliverable, actual', type: 'number' }
        ] },
        { title: '5. Client feedback', fields: [
          { id: 'feedback_summary', label: 'Client feedback summary', type: 'textarea',
            help: 'Quote the client only with written permission.' }
        ] },
        { title: '6. Actions for the practice', fields: [
          { id: 'actions', label: 'Actions for the practice', type: 'table', rows: 2, columns: [
            { id: 'id', label: '#', type: 'text' },
            { id: 'change', label: 'Change', type: 'text' },
            { id: 'lands_in', label: 'Where it lands', type: 'select', options: ['Template', 'Procedure', 'Offer'] },
            { id: 'owner', label: 'Owner', type: 'text' }
          ] }
        ] }
      ] },

    /* 12 ------------------------------------------------------------ */
    { key: 'invoice', num: '12', title: 'Invoice Cover', short: 'Invoice',
      folder: '05_Invoices', docType: 'INV', classification: 'Client confidential',
      purpose: 'The cover sheet for an invoice: who is billed, what is charged and how to pay.',
      sections: [
        { title: 'Bill to', fields: [
          { id: 'client_legal_name', label: 'Client legal name', type: 'text', required: true },
          { id: 'billing_contact', label: 'Billing contact', type: 'text' },
          { id: 'billing_address', label: 'Billing address', type: 'textarea' }
        ] },
        { title: 'Details', note: 'The issue date is the document date. Payment terms are net 15.', fields: [
          { id: 'invoice_number', label: 'Invoice number', type: 'text', required: true },
          { id: 'due_date', label: 'Due date', type: 'date', required: true },
          { id: 'po_number', label: 'Purchase order', type: 'text' },
          { id: 'sow_reference', label: 'Statement of work', type: 'text', help: 'The SOW identifier for this engagement.' }
        ] },
        { title: 'Charges', fields: [
          { id: 'charges', label: 'Charges', type: 'table', rows: 2, columns: [
            { id: 'item', label: 'Item', type: 'text' },
            { id: 'basis', label: 'Basis (milestone or hours)', type: 'text' },
            { id: 'amount', label: 'Amount (USD)', type: 'money' }
          ] },
          { id: 'expenses', label: 'Expenses, at cost, receipts attached (USD)', type: 'money' },
          { id: 'total_due', label: 'Total due (USD)', type: 'money', required: true }
        ] },
        { title: 'How to pay', note: 'Quote the invoice number with your payment.', fields: [
          { id: 'payment_instructions', label: 'Payment instructions', type: 'textarea' }
        ] }
      ] }
  ];
})();
