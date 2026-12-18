// The Resume page (Loy, 17 Dec 2026), built from her master resume (Mildred_Owens_Resume_MASTER_ATS_Achievements_2026-12-16.pdf), wording unchanged.
// Email owens.loy7@gmail.com added at Loy's word (17 Dec). Phone number and city are left off on purpose (public page).
import { createScrollStage } from '../engine/scrollstage.js';
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const arrow = '<svg viewBox="0 0 16 16"><path d="M5 11L11 5M6 5h5v5"/></svg>';
const head = (tag, h) => `<div class="sec-head"><div data-rv><span class="tag" data-gl="tag"><i></i>${tag}</span><h2 data-words>${h}</h2></div></div>`;
const card = (inner, i = 0) => `<div class="mini porc" data-gl="porc" data-grow="true" data-corner="1,0" data-reach="105" data-rv="${(i % 3) * .08}">${inner}</div>`;
const ul = (l) => `<ul>${l.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`;
const R = {
  title: 'Entry-Level Cybersecurity Analyst | SOC Analyst (Tier 1) | IT Help Desk and Technical Support | Security+ | ISC2 CC',
  summary: 'Cybersecurity and Networking B.S. graduate (summa cum laude, 4.00 GPA) with CompTIA Security+ and ISC2 Certified in Cybersecurity (CC). Stopped a live tech-support impersonation scam without giving up remote access, financial details or bank information. Kept HIPAA-regulated workstations, accounts and backups running for nearly four years as the on-site IT go-to, after 13 years of IT support at MCM-Japan. Placed in the 94th percentile in the National Cyber League Fall 2024 Team Game. Seeking an entry-level SOC analyst, security analyst, help desk or technical support role; available for shifts, nights, weekends and holidays.',
  skills: [
    ['Security operations (SOC)', 'Security Information and Event Management (SIEM) concepts; Splunk log searches; Wireshark and packet capture (PCAP) analysis; Windows, PowerShell and Linux log review; phishing and social-engineering analysis; indicators of compromise (IOC); YARA rules; incident response; alert triage and escalation; vulnerability assessment; Security Onion and Snort (coursework)'],
    ['Identity and access', 'Identity and Access Management (IAM); multi-factor authentication (MFA); Microsoft Authenticator and Google Authenticator; Microsoft Entra ID (Azure AD) and Microsoft Defender (certificate coursework); least privilege; account provisioning and verification'],
    ['IT support and systems', 'Tier 1 and Tier 2 troubleshooting; Windows; Microsoft 365 and Outlook administration; Teams and Zoom; VoIP phones; patching and updates; Windows Defender; backup and restore; virtual machines; Linux; Bash; Python; GitHub; TCP/IP, DNS, firewalls, routers and switches; Microsoft Azure'],
    ['Frameworks and compliance', 'NIST Cybersecurity Framework (CSF) 2.0; NIST AI Risk Management Framework; OWASP Top 10 for LLM Applications; HIPAA; defense in depth; audit and evidence logging'],
  ],
  jobs: [
    ['Medical Records | IT Systems and Compliance Assistance', 'Jameco Home Health Agency Inc. | California | On-site', 'Jun 2022 - Apr 2026', [
      "Stopped a live tech-support impersonation scam: a fake Microsoft notice froze a supervisor's computer and the caller demanded remote access, financial transaction details and company bank information. Refused every request, shut down the workstation and ended the call; no access or financial information was given.",
      'Contained the risk by restarting, updating and scanning the affected machine (scan clear) and the other workstations, then escalating to the outsourced IT provider; trained staff to spot fraudulent pop-ups, fake support numbers and phishing.',
      'Secured every new account with the company password policy and MFA enrollment, teaching staff to use Microsoft and Google Authenticator; handled lockouts by getting a temporary password from the owner, re-enrolling MFA and having the user set a new password, within owner-held admin controls (least privilege).',
      'Kept HIPAA-regulated workstations compliant by enforcing auto-lock, screen-saver, clean-desk and password policies and secure login settings, and set up Teams and Zoom securely.',
      'Protected patient data and limited downtime by keeping systems patched with Windows Defender active, running backup and restore with verified copies, and resolving workstation, printer and scanner problems.',
      'Onboarded new and reassigned staff: provisioned workstations, assigned each computer and user to a Microsoft 365 license, added users to job-specific access groups, activated Outlook mailboxes and set up VoIP phones and EMR access; tracked physician orders and Medicare deadlines and coordinated HIPAA record releases.']],
    ['Member Services Representative, Credit Unions (remote)', 'Sitel Group', 'Feb 2022 - Apr 2022', ['Resolved Tier 1 issues for 30+ members a day (mobile banking, MFA, password resets, account verification); scored 95% on the training evaluation and escalated suspected fraud.']],
    ['Reservation Center Agent I, Navy Exchange', 'United States Department of War | NAS Jacksonville, FL', 'Nov 2021 - Dec 2021', ['Safeguarded PII in high-volume Navy lodging reservations through strict caller identity verification.']],
    ['Assistant Office & Website Administrator / IT Support', 'MCM-Japan | Fujisawa, Japan', 'Dec 2000 - May 2014', ['Kept daily operations reliable for 13 years by troubleshooting hardware, software and network issues, running backups and malware prevention, maintaining the website and training staff.']],
  ],
  project: ['CIPHER: Security-First Personal AI Assistant', 'Independent project | AI-assisted development', '2026 to present', [
    'Owner and security requirements lead; AI assistants wrote the code and ran the tests under my direction; I approve each sensitive release.',
    'Set the security-first requirement before any code existed, originated owner approval before action, and created the security core, five bundles and 14 foundational controls (specification drafted with AI assistants, each approved by me).',
    'Rated four of ten OWASP LLM risks myself, ordered every gap to be fixed and proven live (work continues), and set the rule that Covered requires a live re-test; my excessive-agency rating was confirmed by attack (54 of 54 unapproved actions refused; test copy 13 November 2026, live version 4 December 2026).',
    'Directed three-stage security testing against the OWASP Top 10 for LLM Applications: (1) attack a test copy, (2) pass a release gate before going live, (3) repeat the attacks on the live system. Testing continues until every risk is verified by a live re-test.',
    'Traced repeated approval prompts to piled-up patches and sent the agents back to my approved design; unsupported limits were loosened, approval gates kept.',
    'Overruled a link-based test fix and required complete test copies with nothing borrowed; a full run under that rule passed with 0 failures (4,877 passed, 15 December 2026).']],
  edu: [
    ['Bachelor of Science, Cybersecurity and Networking', 'DeVry University', 'Oct 2026', 'Summa Cum Laude | 4.00 GPA | Alpha Chi National College Honor Society | Dean\'s List'],
    ['Associate of Applied Science, Information Technology and Networking', 'DeVry University', 'Aug 2024', ''],
    ['Undergraduate Certificate, Networking Essentials', 'DeVry University', 'Dec 2023', ''],
    ['Bachelor of Science in Nursing', 'Pamantasan ng Lungsod ng Maynila, Philippines', '', ''],
  ],
  certs: ['CompTIA Security+ (SY0-701), Mar 2026', 'ISC2 Certified in Cybersecurity (CC), Sep 2025'],
  certsMs: ['Microsoft Cybersecurity Analyst Professional Certificate, Mar 2026'],
  training: ['SOC Core Skills and Active Defense and Cyber Deception (Antisyphon Training, 2023)', 'Cyber Essentials (FedVTE, 2023)', 'Deloitte Cyber Job Simulation (via Forage), July 2025', 'SAP Cybersecurity Engineering Virtual Internship Program (via Forage), January 2023', 'StationX Cybersecurity Accelerator, Apr 2024 - present (in progress)'],
  comps: ['National Cyber League (NCL) Fall 2024 Team Game, DeVry team: 334th of 4,893 (94th percentile).', 'WiCyS-Target Global CTF, 2024: 74th of nearly 800; PCAP and log analysis, IOC development and YARA rules.'],
};
const job = ([t, org, when, b], i) => card(`<span class="no">${esc(when)}</span><h3>${esc(t)}</h3><p>${esc(org)}</p>${ul(b)}`, i);
document.title = 'Resume · Mildred Owens';
document.getElementById('page').innerHTML = `
  <section class="hero tight">
    <div data-rv=".1"><span class="tag" data-gl="tag">Resume</span></div>
    <h1 data-words data-rv=".2">Mildred Owens</h1>
    <p class="sub one" data-rv=".3">${esc(R.title)}</p>
    <div class="acts" data-rv=".5"><a class="btn" data-gl="btn" href="https://www.linkedin.com/in/mildred-owens/" target="_blank" rel="noopener">LinkedIn ${arrow}</a><a class="btn" data-gl="btn2" href="https://github.com/Cyber-Trails" target="_blank" rel="noopener">GitHub ${arrow}</a><a class="btn" data-gl="btn2" href="mailto:owens.loy7@gmail.com">owens.loy7@gmail.com ${arrow}</a><a class="btn" data-gl="btn2" href="contact.html">Contact ${arrow}</a></div>
  </section>
  ${head('Summary', 'Professional summary')}
  <div class="grid3" style="grid-template-columns:1fr">${card(`<p style="font-size:18px;line-height:1.7;max-width:980px">${esc(R.summary)}</p>`)}</div>
  ${head('Skills', 'Core skills')}
  <div class="grid3" style="grid-template-columns:repeat(auto-fit,minmax(300px,1fr))">${R.skills.map(([h, p], i) => card(`<h3>${esc(h)}</h3><p>${esc(p)}</p>`, i)).join('')}</div>
  ${head('Experience', 'Professional experience')}
  <div class="grid3" style="grid-template-columns:1fr">${R.jobs.map(job).join('')}</div>
  ${head('Security project', 'CIPHER')}
  <div class="grid3" style="grid-template-columns:1fr">${job(R.project)}</div>
  ${head('Education', 'Education')}
  <div class="grid3" style="grid-template-columns:repeat(auto-fit,minmax(300px,1fr))">${R.edu.map(([t, o, w, x], i) => card(`${w ? `<span class="no">${esc(w)}</span>` : ''}<h3>${esc(t)}</h3><p>${esc(o)}</p>${x ? `<p>${esc(x)}</p>` : ''}`, i)).join('')}</div>
  ${head('Certifications', 'Certifications and training')}
  <div class="grid3" style="grid-template-columns:1fr">${card(`<h3>Certifications</h3>${ul(R.certs)}<div style="margin-top:22px">${ul(R.certsMs)}</div>`, 0)}${card(`<h3>Training</h3>${ul(R.training)}`, 1)}</div>
  ${head('Competitions', 'Competitions')}
  <div class="grid3" style="grid-template-columns:1fr">${card(ul(R.comps))}</div>
  <section id="floor" class="floor"><footer class="foot"><span>© 2026 Mildred Owens · All rights reserved.</span><span>CyberTrails</span></footer></section>`;
createScrollStage({ canvas: document.getElementById('ss-gl'), field: { kind: 'edges' }, light: [793, 120] }).catch((e) => console.error(e));
