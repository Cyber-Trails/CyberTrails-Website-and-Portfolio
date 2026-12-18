// The project archive, oldest first. (The order follows the course sequence; to be confirmed against the transcript.)
import { portfolioProjects, strengths } from '../portfolio/portfolio-data.js';
const ORDER = ['python', 'smarthome', 'linux', 'traffic', 'netw191', 'cloud', 'sec285', 'mst', 'netw310', 'sec290', 'upland', 'tech460', 'ciphlet', 'cipher'];
const SHORT = { python: 'Introduction to Programming (Python)', smarthome: 'Smart Home & Automation IoT Security Prototype 01', linux: 'Introduction to Operating System (Linux)',
  traffic: 'IoT Multi Traffic Controller Prototype', netw191: 'Fundamentals of IT and Networking', cloud: 'Fundamentals of Cloud Computing (Azure)', sec285: 'Information System Security',
  mst: 'Minimum Spanning Trees', netw310: 'Wired, Optical, and Wireless Communications', sec290: 'Fundamentals of Infrastructure Security', upland: 'Upland Home Health Agency Contingency Plan',
  tech460: 'Secure, Scalable Management of IoT-Enabled Physical Access Control', ciphlet: 'Ciphlet Prototype 1', cipher: 'CIPHER' };
// each project's hook: a headline taken from the project itself
const HOOK = { python: 'NOAA weather data, turned into answers with Python and SQL', smarthome: 'A smart home that notices a possible intruder',
  linux: 'The Linux command line, mastered inside a virtual machine', traffic: 'A traffic light that obeys the cloud',
  netw191: 'From the first IP address to a secured wireless network', cloud: 'Virtual machines, networks and alerts, built in Microsoft Azure',
  sec285: 'Encryption, firewalls and MFA, tested in live virtual labs', mst: 'Prim versus Kruskal: the cheapest way to connect a network',
  netw310: 'Signals, cables and antennas: how data really travels', sec290: 'Catching attacks hidden in network traffic',
  upland: 'Keeping patient care running through outages and cyberattacks', tech460: '92 out of 100: an IoT-first answer to physical access control',
  ciphlet: 'A conversational AI companion on a Raspberry Pi 5', cipher: 'A personal AI built around human authority' };
const byId = Object.fromEntries(portfolioProjects.map((p) => [p.id, p]));
const LABEL = Object.fromEntries(strengths.map((s) => [s.id, s.label]));
export const archive = ORDER.map((id, i) => { const p = byId[id], [code, area] = p.category.split(' · ');
  // no course numbers: a short subject label is enough, the title says what the project is
  const kind = id === 'tech460' ? 'Senior project' : code.startsWith('Personal') ? 'Personal project' : (area || '');
  const label = id === 'tech460' ? 'Senior project · M.C. Dean' : code.startsWith('Personal') ? `Personal project · ${area}` : area;
  return { id, hook: HOOK[id], n: String(i + 1).padStart(2, '0'), kind, label, area: id === 'tech460' ? 'M.C. Dean' : area || '', title: SHORT[id], full: p.title, desc: p.description, image: p.image,
    focus: p.imageFocus, fit: p.imageFit, slides: p.deck ? p.deck.count : 0, skills: p.strengths.map((s) => LABEL[s]), href: id === 'cipher' ? 'cipher.html' : `project-${id}.html` }; });   // CIPHER's project page is the CIPHER page itself (Loy, 2026-11-14)
export const byKey = Object.fromEntries(archive.map((a) => [a.id, a]));
