// Credentials: everything here comes from Loy's own certificates, badges and resume (references/credentials).
// Certificate ID numbers and verification codes are covered on every image; none appear on the site.
const A = 'assets/credentials/';
export const CREDLY = 'https://www.credly.com/users/mildred-owens.d2664280/badges';

export const degree = {
  school: 'DeVry University',
  title: 'B.S. Cybersecurity & Networking',
  date: 'October 2026',
  honors: 'Summa cum laude · 4.00 GPA',
  note: 'Dean’s List every term, freshman through senior',
};

// the three professional certifications stand on the shelf
export const certs = [
  { name: 'CompTIA Security+', sub: 'CompTIA · Security+ ce', status: 'Active through March 2029', badge: A + 'badge-secplus.webp',
    doc: { src: A + 'cert-comptia-secplus.webp', caption: 'CompTIA Security+ certificate, March 11, 2026' } },
  { name: 'Certified in Cybersecurity', sub: 'ISC2 · CC', status: 'Active through August 2028', badge: A + 'badge-isc2-cc.webp', light: true, shape: 'sq',
    doc: { src: A + 'cert-isc2-cc.webp', caption: 'ISC2 Certified in Cybersecurity certificate, certification cycle Sep 1, 2025 to Aug 31, 2028' } },
  { name: 'Microsoft Cybersecurity Analyst', sub: 'Microsoft · Coursera', status: 'Earned March 2026', badge: A + 'badge-ms-analyst.webp', shape: 'sq' },
  { name: 'AI Skills Fest 2026', sub: 'Microsoft', status: 'Earned June 2026', badge: A + 'badge-ai-skills-fest.webp', shape: 'hex' },
];

export const honors = [
  { name: 'Alpha Chi Honor Society', seal: A + 'seal-alpha-chi.webp', light: true },
  { name: 'National Society of Leadership and Success', seal: A + 'seal-nsls.webp' },
  { name: 'Women+Tech Scholars, Leader Level', seal: A + 'seal-women-tech-leader.webp', fill: true },
  { name: 'DeVry Proud', seal: A + 'seal-devry-proud.webp' },
];

export const memberships = ['ISC2 Inland Empire Chapter', 'ISACA', 'WiCyS', 'Women in Technology (DeVry)', 'StationX'];
export const strengths = ['Achiever', 'Strategic', 'Individualization', 'Intellection', 'Developer'];

// the console: one tab at a time, newest first
const doc = (n, caption) => ({ src: A + n + '.webp', thumb: A + n + '-t.webp', caption });
export const tabs = [
  { id: 'competitions', label: 'Competitions', items: [
    { title: 'National Cyber League, Fall 2024 Team Game', meta: 'Cyber Skyline',
      detail: '334th of 4,893 nationally, 94th percentile. Top categories: Forensics (96th), Network Traffic Analysis (95th), Password Cracking (95th).',
      badge: A + 'badge-ncl-fall-2024.webp', docs: [doc('ncl-fall-2024-scorecard', 'NCL Fall 2024 Team Game score card'), doc('ncl-fall-2024-forensics', 'NCL Fall 2024 Forensics module results')] },
    { title: 'WiCyS SANS CTF', meta: 'WiCyS · September 2024', detail: 'Tier 1 player.' },
    { title: 'WiCyS + Target Global Cybersecurity Challenge', meta: 'WiCyS · Target · 2024', detail: 'Tier 1 participant, ranked 74th of 765+ players.',
      badge: A + 'badge-wicys-target-tier1.webp' },
    { title: 'National Cyber League, Spring 2024', meta: 'Cyber Skyline', detail: 'Player.', badge: A + 'badge-ncl-spring-2024.webp' },
  ] },
  { id: 'courses', label: 'Courses & Training', items: [
    { title: 'AI for Ethical Hacking & Cybersecurity', meta: 'DeVry University · 55+ hours · August 2026', docs: [doc('devry-ai-ethical-hacking', 'AI for Ethical Hacking & Cybersecurity, certificate of completion')] },
    { title: '3 Days Linux Log Analysis Challenge', meta: 'Haxcamp by Haxsecurity · August 2025', docs: [doc('haxcamp-linux-log', '3 Days Linux Log Analysis Challenge, certificate of completion')] },
    { title: 'Git and GitHub Beginners’ Experience', meta: 'DeVry University SIS Showcase · July 2025', docs: [doc('devry-git-github', 'Git and GitHub Beginners’ Experience, certificate of completion')] },
    { title: 'Introduction to Pen Testing for Cybersecurity Professionals', meta: 'LinkedIn Learning · October 2023', docs: [doc('linkedin-intro-pen-testing', 'LinkedIn Learning certificate')] },
    { title: 'IT Security Foundations: Core Concepts', meta: 'LinkedIn Learning · October 2023', docs: [doc('linkedin-it-security-foundations', 'LinkedIn Learning certificate')] },
    { title: 'Ethical Hacking: Vulnerability Analysis', meta: 'LinkedIn Learning · October 2023', docs: [doc('linkedin-ethical-hacking', 'LinkedIn Learning certificate')] },
    { title: 'Cyberessentials (Public Version)', meta: 'FedVTE · September 2023', docs: [doc('fedvte-cyberessentials', 'FedVTE Cyberessentials certificate of completion')] },
    { title: 'Introduction to Cloud Computing (CC0101EN)', meta: 'IBM via edX · Cloud Computing Core badge · December 2022', badge: A + 'badge-cloud-core.webp', credly: true,
      docs: [doc('ibm-edx-cloud', 'IBM CC0101EN Introduction to Cloud Computing, edX verified certificate')] },
  ] },
  { id: 'leadership', label: 'Leadership', items: [
    { title: 'Foundations of Leadership Certificate (FOL 101-2)', meta: 'National Society of Leadership and Success · November 2022',
      detail: 'Set SMART goals and a plan to reach them; three Speaker Broadcasts and three Success Networking Team meetings.', badge: A + 'badge-nsls-fol-101-2.webp',
      docs: [doc('nsls-fol-101-2', 'NSLS Foundations of Leadership Certificate, issued November 21, 2022')], link: 'https://app.nsls.org/web/public/social/share/badge/U96QoPsQ4SgJkhLdnCtxpH' },
    { title: 'Orientation and Leadership Training Certificate (FOL 101-1)', meta: 'National Society of Leadership and Success · November 2022',
      detail: 'NSLS Orientation, Leadership Training Day and the program workbook.', badge: A + 'badge-nsls-fol-101-1.webp',
      docs: [doc('nsls-fol-101-1', 'NSLS Orientation and Leadership Training Certificate, issued November 7, 2022')], link: 'https://app.nsls.org/members/public/verifiable-credentials/badge/U96QoPsQ4SgJkhLdnCtxpH' },
  ] },
  { id: 'simulations', label: 'Job Simulations', items: [
    { title: 'Cyber Job Simulation', meta: 'Deloitte via Forage · July 2025', detail: 'Practical tasks in cyber security.', docs: [doc('deloitte-forage-cyber', 'Deloitte Cyber Job Simulation, certificate of completion')] },
    { title: 'Introduction to Cloud Job Simulation', meta: 'Datacom via Forage · July 2025', detail: 'Registered an application on the cloud and created a GitHub Actions workflow.', docs: [doc('datacom-forage-cloud', 'Datacom Introduction to Cloud Job Simulation, certificate of completion')] },
    { title: 'Cybersecurity Engineering Virtual Internship Program', meta: 'SAP via Forage · January 2023', docs: [doc('sap-forage-internship', 'SAP Cybersecurity Engineering Virtual Internship Program, certificate of completion')] },
  ] },
];
