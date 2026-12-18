// Upland Home Health Agency Contingency Plan: content from the project PDF.
export default {
  id: 'upland',
  tags: ['University project', 'Data security and privacy', 'Healthcare'],
  title: 'Safeguarding Critical Healthcare Operations',
  lede: 'A contingency plan for Upland Home Health Agency: how patient care, records and billing keep running, securely and in line with HIPAA, through system outages and cyberattacks.',
  figures: [['Critical processes', '4', 'EHR, scheduling, billing, care plans'], ['Plan review', 'Annual', 'With regular training and drills'], ['Compliance', 'HIPAA', 'Built into every step'], ['Slides', '6', 'Full presentation']],
  blocks: [
    { t: 'head', tag: 'The objectives', h: 'Care that does not stop' },
    { t: 'minis', cols: 3, num: false, items: [
      ['Patient care', 'Maintain patient care and data integrity during system outages or cyberattacks.'],
      ['Operations', 'Support clinical and administrative work while systems are down.'],
      ['Compliance', 'Comply with HIPAA regulations throughout.']] },
    { t: 'head', tag: 'When systems go down', h: 'The fallback plan' },
    { t: 'steps', items: [['Protect', 'EHR, scheduling, billing, care plans'], ['Fall back', 'Manual intake, offline tracking'], ['Communicate', 'Secure phone-based backup'], ['Recover', 'Reconcile and upload securely']] },
    { t: 'head', tag: 'Keeping it ready', h: 'A plan that is practised' },
    { t: 'minis', cols: 2, num: false, items: [
      ['Training and simulations', 'Regular staff training and drills, so everyone knows the fallback before it is needed.'],
      ['Clear roles', 'Contingency roles and responsibilities assigned in advance.'],
      ['Backup checks', 'Backup audits and encrypted storage checks.'],
      ['Annual review', 'The plan reviewed and updated every year.']] },
  ],
  takeaway: 'The plan supports HIPAA compliance and operational continuity, prepares staff for real-world disruptions, and keeps care secure and patient-centered at all times.',
  takeawayCite: 'Final thoughts',
  slides: 6,
  more: ['sec285', 'sec290', 'tech460'],
};
