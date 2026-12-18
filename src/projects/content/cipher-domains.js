// The three domains on the CIPHER page (CW4, 2026-12-04; list refreshed from the 14 Dec 2026 update file): what each domain is meant to do, marked by where it stands.
// Public text only, outcome level. live = running now; built = built, waiting for Loy's approval or in testing;
// planned = on the plan; suggested = an idea added for Loy to keep or strike.
export default {
  intro: {
    tag: 'Three domains',
    h: 'Why CIPHER is built around three domains',
    p: [
      'I organised CIPHER around three domains, because each one answers a question I care about. Cybersecurity Intelligence: can he help me see, understand and respond to threats? Human Empowerment: does he make me more capable, without replacing me? Resilience: does he keep working, stay honest when something goes wrong, and come back whole?',
      'Security leads in all three. He asks before he acts, he says "unknown" rather than guess, and every change to his security waits for my own yes. Each card lists what I intend him to do, marked by where it stands today.',
    ],
  },
  legend: [
    ['live', '✓', 'Live: running now'],
    ['built', '◐', 'Built: waiting for my approval, or in testing'],
    ['planned', '○', 'Planned'],
    ['suggested', '○', 'Planned (suggested): an idea, still to be decided'],
  ],
  domains: [
    { h: "Cybersecurity Intelligence", p: "Seeing, understanding and responding to threats, and learning to do it well.", rows: [
      ["live", "Alert and event-record analysis, with triage and next steps"], ["live", "Network and packet-capture analysis, with hands-on labs"], ["live", "Indicator (IOC) extraction, made safe to share"], ["live", "MITRE ATT&CK mapping and technique teaching"], ["live", "Vulnerability prioritization, aligned with CISA KEV and EPSS"], ["live", "Known-exploited flaws matched against the apps on his own Mac"], ["live", "Cyber threat intelligence (CTI): enrichment and exercises"], ["live", "OSINT on request, and OSINT practice"], ["live", "Response reasoning: investigation timelines, correlation and reports"], ["live", "Threat detection on the records and captures I give him"], ["live", "Community detection rules applied to event records, with practice"], ["live", "Forensic reasoning: timelines and evidence"], ["live", "SOC exercises and analyst practice, with hints, scoring and debriefs"], ["live", "Security research with cited sources"], ["live", "A daily cyber intelligence pack, with the source and freshness of every item"], ["live", "Adaptive SOC roadmap, course memory and a packet-analysis coach"], ["live", "A declared lab boundary for any offensive practice"], ["planned", "Live threat monitoring of my own systems"], ["planned", "Live SIEM and EDR connection"], ["planned", "Running scanners and attacks, only inside a declared lab"], ["planned", "Virtual practice labs for SIEM and offensive-security work"], ["planned", "Disk and memory forensics"], ["planned", "Writing new detection rules"], ["planned", "A Cybersecurity Command Center screen"], ["planned", "Live SOC and response operations, threat hunting at scale"], ["planned", "Governed helper agents for security work, under his authority"], ["suggested", "Phishing check: a suspicious message explained, with the warning signs marked"], ["suggested", "Home-network check, read-only: which devices are on my network, in plain English"], ["suggested", "A weekly plain-English security note for family and friends"]
    ] },
    { h: "Human Empowerment", p: "Making me more capable: learning, planning and getting real work done, with me in charge.", rows: [
      ["live", "Teaching and guided learning on any topic, from my own library first"], ["live", "Study assistance and study planning: plans, re-planning, flashcards, weak spots"], ["live", "Quizzes, exercises and practice, one question at a time"], ["live", "Progress and mastery tracking, with real tests that prove mastery"], ["live", "Subnetting drills and exam-plan awareness"], ["live", "Repeat-after-me practice"], ["live", "Visual teaching on a generative lightboard that draws as he explains"], ["live", "3D and HUD generative, holographic visuals"], ["live", "On-device image generation, built stroke by stroke in front of me"], ["live", "Diagrams, charts and lesson notes, saved as pictures or PDFs"], ["live", "Research with sources, reading pages and the documents I share"], ["live", "Productivity: timers, alarms, notes, calendar, and drafts that send only on my yes"], ["live", "Reminders and planning"], ["live", "Help on my Mac: apps, files, folders, websites and windows, when I ask"], ["live", "Help in my own browser: my email opened and read, replies drafted for my yes"], ["live", "Listen mode: he stays quiet while I think out loud, until I ask him to act"], ["live", "Memory I control: see, search, keep, edit and delete what he remembers"], ["live", "Music on request, singing and a happy mode"], ["live", "Hands-free use, read-aloud and comfort settings"], ["live", "NEW: Reads whole web articles, your files and attachments, and saves long writing to Notes (8 December)"], ["live", "NEW: Closes boxes, windows and documents in your apps himself (6 December)"], ["built", "A private view of my day: agenda, tasks, study progress and what needs attention"], ["planned", "Do-with-me and do-for-me modes, beside today's teach-me"], ["planned", "Broader step-by-step guided workflows"], ["planned", "Validated assistive modes for accessibility"], ["planned", "Moving, renaming or deleting my files"], ["planned", "Switching smart-home devices directly (only through my Shortcuts for now)"], ["planned", "An owner lock: he answers only to me"], ["planned", "CIPHER on phone, iPad and laptop"], ["suggested", "Interview and presentation rehearsal, with him as the interviewer and honest feedback"], ["suggested", "A weekly learning review: what I mastered and what to revisit"], ["suggested", "Notes turned into a study guide or a slide outline"], ["suggested", "Lessons in simpler words or another language, on request"]
    ] },
    { h: "Resilience", p: "Built to keep working, to be honest when something fails, and to recover whole.", rows: [
      ["live", "Provider and model fallback, automatic"], ["live", "Keeps working on an on-device model when online services fail, and says so"], ["live", "Honest about degraded service: says what is unavailable and keeps going"], ["live", "A Health Control Center that shows his real state, with a quick check on open"], ["live", "A start-up self-check, with problems reported in the Health Control Center"], ["live", "Early detection: notices repeated failures, a silent microphone or speaker, names the true cause and warns once"], ["live", "Keeps hearing and speaking when I switch headphones or microphones"], ["live", "Restarts at login and after a crash, with memory and lesson progress kept"], ["live", "A one-place recovery kit, proven by a restore drill"], ["live", "A full rebuild from the recovery kit with one installer"], ["live", "The previous healthy version always kept, so a rollback is one step"], ["live", "An approval gate: every sensitive change waits for my own yes to that exact change"], ["live", "Every release passes the full test suite and a real-world check before it goes live"], ["live", "What he says he can do comes from a record of what is actually running"], ["live", "Outside components checked for known vulnerabilities"], ["live", "A tamper-evident record of what he does"], ["live", "NEW: A model I pick by hand stays until I change it (11 December)"], ["live", "NEW: A backup or recovery fails, and says so, if an approved part of him is missing or changed (9 December)"], ["live", "NEW: Written recovery guides, including a clean-computer install manual (9 December)"], ["built", "Automatic nightly backups, verified and mirrored to several drives, with an encrypted off-site copy"], ["built", "A readiness check that proves a new version keeps every live ability before I am asked"], ["planned", "Dependency watch: alerts when an outside component is abandoned, changes licence or becomes unsafe, with a replacement plan"], ["planned", "A resilience dashboard"], ["planned", "Backup and recovery reasoning for my own systems"], ["planned", "Recovery planning, with RTO and RPO reasoning"], ["planned", "Business Impact Analysis (BIA)"], ["planned", "Credential resilience"], ["planned", "Human and system resilience"], ["planned", "Self-healing that only proposes changes, and waits for my approval"], ["planned", "Enterprise features"], ["suggested", "A one-minute restore-drill report I can read each month"], ["suggested", "Power awareness: a warning before a low battery cuts a lesson short"]
    ] },
  ],
  more: [
    { tag: "Parallel capacity", h: "Several things at once", p: "He keeps the conversation going while other work runs beside it.", rows: [
      ["live", "His start-up health check runs beside the conversation, never in its way"], ["live", "Memory recall runs alongside understanding, so answers do not wait for it"], ["live", "The daily cyber intelligence pack is prepared on its own"], ["live", "Microphone, speaker and smoothness watched quietly while he talks"], ["built", "Nightly backups that run on their own while I sleep"], ["planned", "Governed helper agents working on several tasks at once, under his authority"], ["suggested", "Research that keeps running while we talk, announced when it is ready"], ["suggested", "A visible list of the tasks he is working on, which I can pause or cancel"]
    ] },
    { tag: "Agentic capabilities", h: "Acting on my Mac", p: "He acts when I ask. Anything that sends, buys, deletes or changes a setting waits for my yes.", rows: [
      ["live", "Opens any app, folder, file or website by name"], ["live", "Clicks, types and scrolls in my apps, and says what he is about to do"], ["live", "Plays the music I ask for"], ["live", "Writes notes, and checks they exist before saying done"], ["live", "Drafts messages and emails that send only on my yes"], ["live", "Arranges windows, and moves himself to the screen I mean"], ["live", "Looks at my screen only when I ask"], ["live", "Checks the result before he says done"], ["live", "NEW: Reads whole web articles, your files and attachments, and saves long writing to Notes (8 December)"], ["live", "NEW: Closes boxes, windows and documents in your apps himself (6 December)"], ["planned", "Longer tasks across several apps, step by step"], ["planned", "Moving, renaming or deleting my files"], ["planned", "Do-with-me and do-for-me modes"], ["suggested", "Forms I approve in advance, filled in and stopped before sending"]
    ] },
    { tag: "HOLO", h: "Holographic visuals", p: "How he shows what he means: light, depth and motion, built as he speaks.", rows: [
      ["live", "Holographic HUD lessons: animated scenes that build step by step as he speaks"], ["live", "Generative 3D scenes and node graphs"], ["live", "A drawing board he writes on as he explains, movable to any of my screens"], ["live", "A Health Control Center with a holographic chamber he docks in"], ["live", "The Connectome: an interactive 3D map of his own parts"], ["live", "A figure of light whose expressions and eyes show his real state"], ["live", "Captions of his words, on request"], ["live", "A public view for recordings that hides private details on screen"], ["built", "More natural speaking motion, made only from his approved stills"], ["planned", "A full 3D body that moves as one connected whole"], ["planned", "Space awareness: visuals placed where my screen has room"], ["suggested", "A holographic threat map for the daily intelligence pack"], ["suggested", "Lessons saved as short clips I can replay"]
    ] },
  ],
  registry: {
    tag: 'Registry',
    h: 'Built with my approval as the owner gate',
    note: "Every change to his security waits for my own yes to that exact change. This registry lists releases I approved by name, newest first. Work still in progress is not listed here.",
    rows: [
      ["2026-12-11", "A model I pick by hand stays until I change it"],
      ["2026-12-08", "He reads whole articles and my files, and saves long writing to Notes"],
      ["2026-12-06", "He closes boxes, windows and documents in my apps himself"],
      ["2026-12-04", "Interview mode: one switch for public-only answers when an audience is present"],
      ["2026-12-04", "Desktop command on my terms: he opens and clicks what I ask"],
      ["2026-12-03", "Hands on every turn: everyday Mac actions I ask for run directly; sending, deleting, buying and settings still wait for my yes"],
      ["2026-11-30", "An everyday yes that comes too late is not used, and he offers to ask again"],
      ["2026-11-28", "His approved eyes in every everyday expression"],
      ["2026-11-25", "Key presses go only to the app I name, checked before he says done"],
      ["2026-11-19", "Switching headphones or microphones works without a restart"],
      ["2026-11-16", "He hears through the microphone I pick, and keeps speaking after I swap earbuds"],
      ["2026-11-14", "Memory view: I can see, search, edit and delete what he remembers"],
      ["2026-11-14", "A public view of his Health Control Center for recordings"],
      ["2026-11-12", "The previous healthy version is always kept for rollback"],
      ["2026-11-10", "A full rebuild from my recovery drive with one installer, with recovery manuals"],
      ["2026-11-09", "His drawing board moves to any of my screens and stays there"],
      ["2026-11-09", "Quiet listening: in standby nothing on my Mac is turned down"],
      ["2026-11-08", "My official introduction, spoken exactly as I wrote it, and a true list of what is live"],
      ["2026-11-08", "A release that fails puts the running version back exactly as it was"],
      ["2026-11-07", "Music, apps and a screen look, in my own words"],
      ["2026-11-07", "His security-first statement, in his core definition"],
      ["2026-11-07", "Patient by default: my thinking pauses no longer end my turn; listen mode; my scripts word for word"],
      ["2026-11-06", "He keeps the whole conversation in mind"],
      ["2026-11-04", "One Mind: he understands me by meaning, even short phrases"],
      ["2026-11-04", "One smooth expression per reply"],
      ["2026-11-02", "He recognises me when I speak; subtle speaking motion, a resting look-around, subnetting drills, and the Connectome"],
      ["2026-11-02", "A faster answer after I say \"hold on\""],
      ["2026-11-01", "Early detection: he names the true cause, warns once, and keeps going on his on-device model"],
      ["2026-10-31", "Releases never write to or delete from my backup drive"],
      ["2026-10-31", "The risk-based approval gate: sensitive changes wait for my own yes"],
    ],
  },
};
