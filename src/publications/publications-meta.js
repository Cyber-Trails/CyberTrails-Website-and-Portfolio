// Publications: the topic groups and hashtags for each story (Loy approved the groups 2026-11-21; Cryptography and Trust and the Permission story's topic approved 2026-11-30). Story text, dates and links come from publications-data.js.
import { stories } from './publications-data.js';
export const SITE = 'https://cybertrails.tech';
export const CATS = [
  { id: 'cipher', name: 'CIPHER', blurb: 'The story of building CIPHER, a security-first AI assistant.' },
  { id: 'ai', name: 'AI Security and OWASP: Proving AI Wrong', blurb: 'Testing AI and web security claims against real evidence.' },
  { id: 'crypto', name: 'Cryptography and Trust', blurb: 'How digital trust is built, and what the quantum era means for it.' },
  { id: 'aware', name: 'Security Awareness', blurb: 'Everyday security lessons, the law and social engineering.' },
  { id: 'career', name: 'Career and Certifications', blurb: 'Learning, certifications and the road into cybersecurity.' },
];
export const META = {
  'q-day-disclosure': { cat: 'crypto', tags: ['ArtificialIntelligence', 'AI'] },
  'permission-is-not-a-prompt': { cat: 'ai', tags: [] },
  'cipher': { cat: 'cipher', tags: ['CIPHER', 'AIAssistant', 'SecurityFirst', 'HumanControl', 'Cybersecurity'] },
  'identity-disruption': { cat: 'cipher', tags: ['CIPHER', 'Identity', 'HumanPotential', 'AI', 'Cybersecurity'] },
  'prompt-injection': { cat: 'ai', tags: ['PromptInjection', 'OWASP', 'LLMSecurity', 'AIAgents', 'CIPHER'] },
  'ai-security-paradox': { cat: 'ai', tags: ['AISecurity', 'Cybersecurity', 'AIThreats', 'Innovation'] },
  'html-injections-1': { cat: 'ai', tags: ['HTMLInjection', 'WebSecurity', 'PHP', 'Cybersecurity'] },
  'pen-vs-panic': { cat: 'aware', tags: ['Cybersecurity', 'KidlinsLaw', 'ProblemSolving'] },
  'eavesdropping': { cat: 'aware', tags: ['Privacy', 'Wiretap', 'SecurityLaw', 'Cybersecurity'] },
  'plug-and-prey': { cat: 'aware', tags: ['SocialEngineering', 'USB', 'SecurityAwareness', 'Cybersecurity'] },
  'beyond-the-badge': { cat: 'career', tags: ['CompTIASecurityPlus', 'Certification', 'Perseverance', 'Cybersecurity', 'Career'] },
  'intelligence-is-not-permission': { cat: 'ai', tags: [] },
  'breaking-the-loop': { cat: 'cipher', tags: ['RootCauseAnalysis', 'DisasterRecovery', 'ProblemSolving', 'TechLogistics', 'EngineeringMindset'] },
  'when-a-backup-is-not-a-recovery-strategy': { cat: 'cipher', tags: [] },
  'five-years': { cat: 'career', tags: ['Cybersecurity', 'DeVry', 'Graduation', 'Career', 'Learning'] },
};
/* the page's opening story is always the newest by date (Loy, 2026-12-10); it lives at publications.html */
export const HOME = stories.reduce((a, s) => (s.date > a.date ? s : a), stories[0]).cover;
export const pageOf = (id) => (id === HOME ? 'publications.html' : `publication-${id}.html`);
