// CIPHER page: the news cards (one glass card each, in a scrolling grid). Source: Current_Updates, news cards of 14 Dec 2026,
// plus the filled NOW_building_testing file. Each card has a fixed id. l = label from the file, t = title, c = text.
// Update rule (Loy): each new file replaces the old; change only what differs. Nothing goes live without her yes.
// 15 Dec webupd: three new cards from NOW_building_testing (front of their rows). Loy lifted the hold on 15 Dec: "A stronger mind on my Mac" is shown, and brain-stays uses the news file wording.
// Decided by Loy ("decide for me", 14 Dec): brain-stays is shown with wording that keeps the public speech rule (no model talk);
// stronger-mind ("A stronger mind on my Mac", local wording) is left off. Add it back only if Loy words it without cloud/local.
export default {
  cards: [
    { id: 'reads-writes', l: 'MILESTONE', t: 'Reading and writing with me', c: 'He reads whole articles and my files, and saves long writing to my Notes.' },
    { id: 'brain-stays', l: 'MILESTONE', t: 'My choice of model stays', c: 'When I pick the model that answers, it stays until I change it.' },
    { id: 'stronger-mind', l: 'NOW TESTING', t: 'A stronger mind on my Mac', c: 'Better answers from what runs on my own computer.' },
    { id: 'controls-bench', l: 'NOW TESTING', t: 'Security controls on the bench', c: 'Each control is tested one by one before any change goes live.' },
    { id: 'security-controls', l: 'NOW TESTING', t: 'His security controls', c: 'I am testing his security controls one by one, on a copy of the live system. Fixes go live only on my yes.' },
    { id: 'llm-risks', l: 'NOW TESTING', t: 'AI-specific risks', c: 'I am testing him against the OWASP Top 10 for LLM Applications, a public list of the main risks for AI systems.' },
    { id: 'backups', l: 'NOW TESTING', t: 'Nightly backups on several drives', c: 'Copies made on their own, with an encrypted copy kept elsewhere. In testing.' },
    { id: 'readiness', l: 'NOW TESTING', t: 'A readiness check before every release', c: 'Proves a new version keeps every live ability before I am asked.' },
    { id: 'finishes-sentences', l: 'NOW TESTING', t: 'He finishes his sentences', c: 'He stops when I mean stop, not at any stray sound.' },
    { id: 'quicker-never-cutting', l: 'IN THE MAKING', t: 'Quicker replies, never cutting in', c: 'He answers sooner and still waits until I finish.' },
    { id: 'lessons-cipher', l: 'IN THE MAKING', t: 'Lessons that use CIPHER himself', c: 'Hands-on AI and security lessons, with interactive 3D chapters.' },
    { id: 'natural-speaking', l: 'IN THE MAKING', t: 'A more natural way of speaking', c: 'Smoother mouth movement while he talks, made only from the images of him I have approved.' },
    { id: 'quicker-replies', l: 'IN THE MAKING', t: 'Quicker replies', c: 'Shortening the wait between my words and his answer, without cutting me off.' },
    { id: 'book', l: 'IN THE MAKING', t: 'A book: Empower, Not Replace', c: 'I am writing about building CIPHER. AI should empower people, not replace them, and secure them, not endanger them.' },
    { id: 'academy', l: 'IN THE MAKING', t: 'CIPHER Academy', c: 'Hands-on lessons in AI and security, using CIPHER as the real example, with interactive 3D chapters starting with security architecture.' },
    { id: 'command-center', l: 'COMING NEXT', t: 'A Cybersecurity Command Center', c: "One screen for the day's security picture. Planned." },
    { id: 'day-view', l: 'COMING NEXT', t: 'A private view of my day', c: 'Agenda, tasks, study progress and what needs my attention. Built, not yet live.' },
    { id: 'body-one', l: 'COMING NEXT', t: 'A body that moves as one', c: 'A full 3D body with connected, natural movement. Planned.' },
  ],
};
