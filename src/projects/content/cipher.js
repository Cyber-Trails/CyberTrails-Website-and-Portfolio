// CIPHER: built only from the public-safe brief, outcome level (checked against the CIPHER post filter).
import { VIDEOS, byTopic, card } from '../../videos/videos-cards.js';
const TESTS = ['ccGuQA3FYqk', 'LT21YQr3rwA', '71Gp1R9RZhY', 'udAfJE98MJY', 'x8L8sYtx-nY'];   // the OWASP testing shorts, in story order
export default {
  id: 'cipher',
  tags: ['Personal project', 'Prototype I', 'In active development'],
  title: 'CIPHER',
  // top of the page (Loy, 2026-11-14): full name under the title, two lines, then his Identity video with the buttons under it
  sub: 'Cybersecurity Intelligence Platform for Human Empowerment and Resilience',
  lede: 'Security-first, independently designed, personal AI assistant and operating platform.',
  lede2: 'Grounded in Zero Trust, least privilege, Defense in Depth, privacy by design, risk-based authorization, accountability, and human governance.',
  video: { youtube: 'DOkOnhOdq0E', src: 'assets/portfolio/cipher/cipher-identity-eyes.mp4', poster: 'assets/portfolio/cipher/cipher-identity-eyes-poster.webp' },
  actsBelow: true,
  subFirst: true,   // 15 Dec 2026 (Loy, layout 1): the full name sits directly under CIPHER, on one line, with the video below it
  presentation: 22,   // 16 Dec 2026: number of slides of Loy's PowerPoint once she sends it (converted to assets/portfolio/decks/cipher/01.webp ...); 0 shows nothing
  // Her statement about her role (Loy, 16 Dec 2026), LONG version from WEBSITE_STATEMENT_CIPHER_2026-12-16_DRAFT.txt, words unchanged (split into three paragraphs only). Short version for later: "I designed and direct CIPHER, a security-first AI assistant for macOS. I set the requirements, the 14 foundational controls and the approve-before-acting rule, and I approve every release. AI engineering assistants write the code and run the tests under my direction."
  role: { title: 'My role in CIPHER', paras: [
    'CIPHER is a voice-first AI assistant for macOS that I designed and direct. I am not a programmer, and I do not pretend to be. I set the requirements, make the design decisions and approve every release, and my AI engineering assistants write the code and run the tests under my direction.',
    'The project began in August 2026 with one requirement: security from the very beginning, before any code existed. From that came my rule that CIPHER never acts on anything sensitive without my approval, and the security core I created: five bundles and 14 foundational controls.',
    'Then I tried to break him. I directed an assessment against the OWASP Top 10 for LLM Applications, and testing overturned one of the verdicts we had given from records alone. So I changed my own standard: a risk counts as covered only after a live re-test. Security testing is ongoing, and each result is reported with its date.'] },
  me: { src: 'assets/portfolio/cipher/cipher-and-me.webp', alt: 'Mildred Owens at her desk, with CIPHER on a screen beside her', caption: 'He lives on my Mac, talks and listens, teaches, researches and helps with real tasks, always under rules I control.', note: 'CIPHER calls me by my nickname Loy.' },
  videoFirst: true,   // Loy: the video right under CIPHER, all the text under the video
  tight: true,
  figures: [],   // Loy: the Domains, In control and Status figures are said in the text already
  pdf: false,
  links: [['Read about CIPHER on Medium', 'https://medium.com/@cybertrails/cipher-23f86a9f1140']],
  blocks: [
    { t: 'minis', cols: 3, num: false, items: [
      ['Cybersecurity intelligence', ['Alert and log analysis, with triage and next steps', 'Packet-capture analysis and labs', 'MITRE ATT&CK mapping', 'Ranking vulnerabilities', 'Hands-on SOC exercises with hints, scoring and debriefs']],
      ['Human empowerment', ['Teaching any topic, with animated visual lessons', 'Study plans, flashcards and quizzes', 'Research with sources', 'Timers, reminders, notes and drafts, after a yes']],
      ['Resilience', ['Runs on interchangeable models with automatic fallback', 'A body of light that shows his real state', 'Says "unknown" rather than guessing']]] },
    { t: 'head', tag: 'Governance', h: 'Not smarter. Governed.' },
    { t: 'minis', cols: 2, num: false, items: [
      ['He asks first', 'Sending, buying, installing, deleting, changing settings or looking at the screen waits for my yes.'],
      ['Done means checked', 'He says a task is done only after checking that it is.'],
      ['Guests present', 'When others are in the room, he keeps the conversation at a public level.'],
      ['Owner-controlled memory', 'What he remembers is mine to control, and forgetting is confirmed.']] },
    // CW5 (Loy, 2026-12-04): "Watch: how I test him", the OWASP testing shorts, linking to the Videos page's OWASP section
    { t: 'html', html: `<section class="vd-strip" aria-labelledby="vd-h-test"><div class="sec-head"><div data-rv><span class="tag" data-gl="tag"><i></i>Watch</span><h2 id="vd-h-test" data-words>How I test him</h2></div><p data-rv=".2">Prompt injection, traps set on purpose and leak checks, tested against the OWASP Top 10 for LLM applications.</p></div>
      <div class="vd-grid vd-g-short">${TESTS.map((id, i) => card(VIDEOS.find((v) => v.id === id), (i % 5) * .06)).join('')}</div>
      <div class="acts"><a class="btn" data-gl="btn2" href="videos.html#owasp">All ${byTopic('owasp').length} testing videos <svg viewBox="0 0 16 16"><path d="M3 8h10M9 4l4 4-4 4"/></svg></a></div></section>` },
  ],
  takeaway: 'I designed and directed CIPHER as architect, product owner, security lead and tester, and taught him to speak. His embodiment design is under my copyright.',
  takeawayCite: 'Mildred Owens',
  slides: 0,
  more: ['ciphlet', 'tech460', 'sec290', 'traffic'],
};
