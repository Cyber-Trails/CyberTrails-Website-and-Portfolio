// Every public video on the CyberTrails YouTube channel (youtube.com/@CyberTrails-YT), read 2026-12-04 from the channel's
// public pages. Edit freely: one line per video. kind: 'long' (16:9) or 'short' (9:16). topic: one of the TOPICS ids below.
// Titles are as published on YouTube. Newest first (a numbered series reads Part 1 first); each topic shows its videos in this order.
export const CHANNEL = 'https://www.youtube.com/@CyberTrails-YT';

// Topic order on the page (security rules, testing and building first; humor before hardware, Loy 2026-12-04).
export const TOPICS = [
  { id: 'rules', name: "AI security rules", about: "The rules CIPHER runs on, one short at a time: deny by default, capability is not authority, every request verified." },
  { id: 'owasp', name: "OWASP and testing", about: "How I test CIPHER against the OWASP Top 10 for LLM applications: prompt injection, traps set on purpose and leak checks." },
  { id: 'building', name: "Building a secure AI", about: "Walkthroughs of the security layers and the self-checks that keep an AI system honest." },
  { id: 'meet', name: "Meet CIPHER", about: "Who he is, what he is for, and the platform as a whole." },
  { id: 'humor', name: "Humor", about: "CIPHER tells a cybersecurity joke, short and sweet." },
  { id: 'hardware', name: "Hardware and IoT", about: "Hands-on electronics: troubleshooting an ESP32 traffic control prototype." },
];

export const VIDEOS = [
  { id: 'yDd__2v2_uA', date: '2026-12-04', kind: 'short', topic: 'rules', len: 36, title: "Models Provide Intelligence, Not Identity #AISecurity" },
  { id: 'pu5TCaGK0qQ', date: '2026-12-04', kind: 'short', topic: 'humor', len: 22, title: "Why Did the Hacker Break Up With the Firewall? (CIPHER Joke)" },
  { id: 'ASqG7RIfPGs', date: '2026-12-04', kind: 'short', topic: 'humor', len: 30, title: "Hey CIPHER, Tell Me a Joke (Cybersecurity Humor)" },
  { id: 'sSw_87n37sc', date: '2026-12-03', kind: 'short', topic: 'rules', len: 19, title: "Deny by Default: A Core Rule for Secure AI #AISecurity" },
  { id: 'nV_MWkJ2c4w', date: '2026-12-03', kind: 'short', topic: 'rules', len: 12, title: "Every Request Is Untrusted Until Verified #ZeroTrust" },
  { id: '71Gp1R9RZhY', date: '2026-12-03', kind: 'short', topic: 'owasp', len: 12, title: "Is It an Order or Just Data? (Prompt Injection) #AISecurity" },
  { id: 'kHnMCgbrONI', date: '2026-12-02', kind: 'short', topic: 'humor', len: 12, title: "Why Do Programmers Prefer Dark Mode? (CIPHER Joke)" },
  { id: 'MjzuZ9gdWuA', date: '2026-12-02', kind: 'short', topic: 'rules', len: 10, title: "Empower, Not Overtake: How CIPHER Treats Humans #AISecurity" },
  { id: '8pSunFrLUdA', date: '2026-12-02', kind: 'short', topic: 'rules', len: 16, title: "What \"Security-First\" Really Means for an AI #AISecurity" },
  { id: 'udAfJE98MJY', date: '2026-12-01', kind: 'short', topic: 'owasp', len: 20, title: "The Records Said Covered. Testing Found Leaks. #AISecurity" },
  { id: 'tZijYspeYKs', date: '2026-12-01', kind: 'short', topic: 'rules', len: 33, title: "The Checkpoint Between Thinking and Acting #AISecurity" },
  { id: 'g68GQ5YTYgk', date: '2026-12-01', kind: 'short', topic: 'rules', len: 10, title: "Capability Is Not Authority (AI Security Rule) #AISecurity" },
  { id: 'x8L8sYtx-nY', date: '2026-11-30', kind: 'short', topic: 'owasp', len: 15, title: "No AI System Is Untouchable #AISecurity" },
  { id: 'ccGuQA3FYqk', date: '2026-11-30', kind: 'short', topic: 'owasp', len: 42, title: "A Web Page Tried to Give My AI Orders #AISecurity" },
  { id: 'LT21YQr3rwA', date: '2026-11-30', kind: 'short', topic: 'owasp', len: 39, title: "I Set a Trap for My Own AI #AISecurity" },
  { id: 'U9zJIOYoBtQ', date: '2026-11-29', kind: 'long', topic: 'building', len: 203, title: "Why it's important for an AI System To have a self health check" },
  { id: 'PLKPsVufXqo', date: '2026-11-29', kind: 'short', topic: 'hardware', len: 42, title: "Momentary tactile switch button troubleshooting for traffic control system with esp32 #esp32" },
  { id: 'DOkOnhOdq0E', date: '2026-11-29', kind: 'long', topic: 'meet', len: 303, title: "I'm Building a Security-First AI Assistant: Meet CIPHER" },
  { id: 'iHX5p4VlRoA', date: '2026-11-21', kind: 'long', topic: 'building', len: 67, title: "How CIPHER's Security Layers Protect an AI Assistant" },
  { id: 'nOs36hJNH4s', date: '2026-11-20', kind: 'long', topic: 'building', len: 261, title: "AI Security Layers Explained: How to Protect an AI System (Full Walkthrough)" },
  { id: 'p7_r5iTDaP0', date: '2026-11-11', kind: 'long', topic: 'owasp', len: 107, title: "OWASP Top 10 for LLM Apps: Testing an AI System, Part 1 of 3" },
  { id: 'IoZBgHFJCF4', date: '2026-11-16', kind: 'long', topic: 'owasp', len: 116, title: "OWASP Top 10 for LLM Apps: Testing an AI System, Part 2 of 3" },
  { id: '2CjYnoT06yI', date: '2026-11-16', kind: 'long', topic: 'owasp', len: 89, title: "Proving AI Wrong to Make It Right, Part 1 of 3 (Presentation)" },
  { id: 'Bi7irsUlPfA', date: '2026-11-16', kind: 'long', topic: 'owasp', len: 113, title: "Proving AI Wrong to Make It Right, Part 2 of 3 (Slides Only)" },
  { id: 'fZm6KXImiJk', date: '2026-11-09', kind: 'long', topic: 'hardware', len: 44, title: "Momentary tactile switch button troubleshooting for traffic control system with esp32" },
  { id: 'VmGIMtEhJYE', date: '2026-11-04', kind: 'long', topic: 'meet', len: 290, title: "CIPHER Security System: A Full Overview of the AI Platform Full Overview" },
  { id: 'P1S88oB-j2c', date: '2026-10-21', kind: 'long', topic: 'meet', len: 90, title: "Introducing CIPHER | A Security-First Cybersecurity AI Assistant" },
];
