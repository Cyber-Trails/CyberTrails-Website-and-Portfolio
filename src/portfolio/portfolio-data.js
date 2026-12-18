// Portfolio content. The list order is the order on the stage: the first five fill the five tablets
// left to right; the rest roll in with the arrows or by pulling. To add a SOC project later, insert an
// entry at the position it should hold. deck = the project's slideshow (assets/portfolio/decks/<id>/NN.webp).

const P = (id, title, category, image, description, strengths, slides, extra = {}) =>
  ({ id, title, category, image, description, strengths, deck: slides ? { id, count: slides } : null, page: id === 'cipher' ? 'cipher.html' : `project-${id}.html`, imageFit: 'cover', imageFocus: [0.5, 0.5], ...extra });

export const portfolioProjects = [
  P('sec290', 'SEC290 Fundamentals of Infrastructure Security', 'SEC290 · Infrastructure Security', 'assets/portfolio/sec290/wireshark-packet-analysis.webp',
    'Hands-on infrastructure security labs: firewall rules, Snort intrusion detection, SSL encryption, attack detection in network traffic, and vulnerability analysis on a test VM network.',
    ['threat-detection', 'vulnerability-assessment'], 35, { imageFocus: [0, 0] }),
  P('cipher', 'CIPHER', 'Personal project · Prototype I', 'assets/portfolio/cipher/cipher-poster.webp',
    'A security-first personal AI system I designed around persistent identity, human authority, and controlled autonomy. Prototype I, in active development.',
    ['ai-systems', 'ai-security-governance'], 22, { imageFocus: [0.5, 0.3] }),   // 17 Dec 2026: Loy's CIPHER presentation (22 slides) replaces the "coming soon" note
  P('tech460', 'TECH460 Senior Project: Secure, Scalable Management of IoT-Enabled Physical Access Control', 'TECH460 Senior Project · M.C. Dean', 'assets/portfolio/tech460/high-level-design.webp',
    'A proposed IoT-first, open-architecture access control solution for M.C. Dean, with a phased 20-week implementation plan.',
    ['hardware-iot', 'security-architecture', 'project-planning'], 28, { imageFit: 'contain' }),
  P('ciphlet', 'Ciphlet Prototype 1', 'Personal project · Raspberry Pi 5', 'assets/portfolio/ciphlet/ciphlet-pi5.webp',
    'A Raspberry Pi 5 conversational AI learning companion: assembled, configured and tested on real hardware, with local and cloud AI and a voice pipeline. Prototype 1, a work in progress.',
    ['ai-systems', 'python-linux', 'hardware-iot'], 13, { imageFocus: [0.55, 0.42] }),
  P('traffic', 'IoT Multi Traffic Controller Prototype', 'CEIS114 · ESP32', 'assets/portfolio/traffic/traffic-controller-lcd.webp',
    'A multiple traffic controller simulation on an ESP32 microcontroller with a web server and smart sensor, including a crosswalk, an emergency buzzer and a cloud-triggered emergency mode.',
    ['hardware-iot'], 39, { imageFocus: [0.5, 0.45] }),
  P('smarthome', 'Smart Home & Automation IoT Security Prototype 01', 'CEIS101 · IoT', 'assets/portfolio/smarthome/tablet.webp',
    'A smart-home circuit simulated and built in Tinkercad, with a door sensor, a distance sensor to watch for a possible intruder, and an automated light.',
    ['hardware-iot'], 29),
  P('linux', 'Introduction to Operating System (Linux)', 'CEIS106 · Linux', 'assets/portfolio/linux/tablet.webp',
    'Linux in a virtual machine: navigating the file system, shell scripting, managing users and groups, IP configuration and monitoring system performance.',
    ['python-linux'], 28, { imageFocus: [0.3, 0.3] }),
  P('python', 'Introduction to Programming (Python)', 'CEIS101 · Python', 'assets/portfolio/python/tablet.webp',
    'Python and SQL with NOAA weather data: building a weather database, querying it, and analyzing temperature and humidity with charts and box plots.',
    ['python-linux'], 39),
  P('cloud', 'Fundamentals of Cloud Computing (Azure)', 'NETW211 · Microsoft Azure', 'assets/portfolio/cloud/tablet.webp',
    'Virtualization and cloud computing with Microsoft Azure: virtual machines, virtual networks, NSG security, Blob storage, and monitoring with alerts.',
    [], 34, { imageFocus: [0.4, 0.5] }),
  P('netw191', 'Fundamentals of IT and Networking', 'NETW191 · Networking', 'assets/portfolio/netw191/tablet.webp',
    'IP addressing, connecting virtual machines to a router, subnetting, testing and troubleshooting connectivity, and securing a SOHO wireless network.',
    [], 29),
  P('sec285', 'Information System Security', 'SEC285 · Information Security', 'assets/portfolio/sec285/tablet.webp',
    'Asymmetric key encryption, stateful firewalls, a BYOD security policy, vulnerability assessment and multifactor authentication, practiced in virtual labs.',
    ['vulnerability-assessment'], 27, { imageFocus: [0.35, 0.5] }),
  P('netw310', 'Wired, Optical, and Wireless Communications with Lab', 'NETW310 · Communications', 'assets/portfolio/netw310/tablet.webp',
    'Wired, optical and wireless data transmission: AM/FM signals, pulse code modulation and line codes, cabling, antenna gain, path loss and bit error rate.',
    [], 29),
  P('upland', 'Upland Home Health Agency Contingency Plan', 'SEC305 · Data Security & Privacy', 'assets/portfolio/upland/tablet.webp',
    'A HIPAA-aligned contingency plan, developed in a real home health work environment, to keep patient care, records and critical operations running through outages and cyberattacks.',
    [], 6, { imageFocus: [0.5, 0.35] }),
  P('mst', 'Minimum Spanning Trees', 'MATH234 · Discrete Math', 'assets/portfolio/mst/tablet.webp',
    "Prim's and Kruskal's minimum spanning tree algorithms applied to weighted graphs in Python, with every result verified in GraphOnline.",
    ['python-linux'], 12, { imageFocus: [0.6, 0.7] }),
];

export const strengths = [
  { id: 'ai-systems', label: 'AI systems' },
  { id: 'ai-security-governance', label: 'AI security & governance' },
  { id: 'python-linux', label: 'Python & Linux' },
  { id: 'hardware-iot', label: 'Hardware & IoT' },
  { id: 'security-architecture', label: 'Security architecture' },
  { id: 'project-planning', label: 'Project planning' },
  { id: 'threat-detection', label: 'Threat detection & analysis' },
  { id: 'vulnerability-assessment', label: 'Vulnerability assessment' },
];

// Credential band sections and their share of the band width (spec §12).
export const credentials = [
  { lead: true, title: 'Credentials', share: 0.18 },
  { title: 'B.S. Cybersecurity and Networking', sub: 'Summa cum laude • 4.00 GPA', share: 0.25 },
  { title: 'CompTIA Security+', sub: 'SY0-701', share: 0.17 },
  { title: 'ISC2 CC', sub: 'Certified in Cybersecurity', share: 0.14 },
  { title: 'Microsoft Cybersecurity Analyst', sub: 'Professional Certificate', share: 0.26 },
];

// Plate layout (approved clean render, 1586 x 992). Each slot is a card window as four corners
// (TL, TR, BR, BL) in plate pixels, plus the text block and card outline. Projects fill slots in order.
export const PLATE = {
  size: [1586, 992],
  image: 'assets/portfolio/plate/stage-empty.webp',
  // the glass tablet (cut from the approved render) and where things sit inside it, in tablet pixels
  tablet: { src: 'assets/portfolio/plate/tablet.webp', size: [560, 680], base: [280, 649], win: [44, 57, 470, 378], text: [280, 428, 456, 186] },
  // carousel path by distance from the front tablet (k): screen x offset, base y, scale, turn (deg), opacity, brightness
  path: { k: [0, 1, 2, 3, 3.6], x: [0, 330, 590, 700, 730], y: [806, 780, 764, 748, 744], s: [.64, .5, .44, .36, .32], r: [0, 30, 38, 46, 48], o: [1, 1, 1, .35, 0], b: [1, .92, .84, .66, .6], front: 800 },
  slots: [
    { win: [[150, 512], [337, 504], [308, 668], [117, 668]], text: [210, 708, 214, -1.2], card: [[96, 490], [352, 480], [322, 762], [70, 762]], base: [190, 752] },
    { win: [[392, 485], [578, 471], [559, 666], [365, 669]], text: [462, 714, 214, -0.6], card: [[372, 462], [592, 450], [570, 776], [328, 778]], base: [448, 768] },
    { win: [[632, 456], [967, 453], [989, 665], [617, 666]], text: [803, 720, 392, 0], card: [[606, 428], [994, 428], [1028, 798], [578, 800]], base: [803, 795] },
    { win: [[1026, 484], [1215, 495], [1243, 663], [1051, 665]], text: [1150, 712, 210, 0.6], card: [[1006, 462], [1236, 476], [1282, 772], [1040, 774]], base: [1162, 766] },
    { win: [[1278, 504], [1458, 519], [1484, 660], [1300, 661]], text: [1395, 705, 196, 1.0], card: [[1262, 482], [1476, 500], [1522, 758], [1296, 760]], base: [1408, 752] },
  ],
  portrait: { left: 86, top: 48, size: 438 },
  bandOverlay: { src: 'assets/portfolio/plate/band-front-left.webp', box: [56, 300, 568, 212] },
  emblem: [6, 4, 176],   // logo big enough to read, clear of her name (Loy, 2026-11-14; was 132)
  nav: [[472, 55, 111, 35], [621, 55, 145, 35], [804, 55, 102, 35], [944, 55, 116, 35], [1098, 55, 130, 35], [1266, 55, 147, 35], [1451, 55, 108, 35]],
  actions: [[1192, 176, 154, 46], [1371, 176, 157, 46]],
  bandCurve: { cx: 800, half: 650, top: 318, topK: 62, bottom: 405, bottomK: 75 },
  // measured centre line of the glass band (plate y every 20px from x=120), read from the approved render so credential text follows the real glass
  bandMid: { x0: 120, step: 20, y: [409.9, 404.9, 400.3, 396.3, 393.0, 390.0, 387.1, 385.0, 383.2, 381.8, 380.2, 378.6, 376.8, 375.1, 373.6, 372.2, 371.0, 369.9, 368.9, 367.9, 366.8, 365.7, 364.9, 364.0, 363.2, 362.7, 362.1, 361.5, 360.7, 359.9, 359.3, 359.0, 358.5, 357.8, 357.6, 357.4, 357.2, 357.4, 357.6, 357.8, 358.4, 358.8, 359.1, 359.6, 360.1, 360.6, 361.2, 361.9, 362.8, 363.8, 364.8, 365.8, 366.9, 368.0, 369.2, 370.6, 372.1, 373.8, 375.6, 377.6, 379.8, 382.2, 384.5, 387.0, 389.8, 392.8, 396.2, 400.8, 406.2, 412.5] },
  credentialStarts: [150, 372, 700, 937, 1177],
  strengthCentres: [92, 286, 478, 642, 825, 1008, 1217, 1462],
  strengthY: 900,
  // network nodes visible in the plate (measured), plus a few faint waypoints that extend the same mesh lines
  nodes: [[50, 121], [15, 149], [43, 173], [20, 180], [145, 201], [91, 208], [56, 213], [82, 225], [118, 228], [101, 235], [37, 238], [154, 242], [46, 249], [61, 286], [108, 307], [64, 330], [242, 355], [130, 379],
    [1581, 227], [1567, 250], [1536, 260], [1516, 267], [1554, 271], [1424, 278], [1478, 278], [1507, 282], [1458, 290], [1504, 289], [1445, 299], [1567, 301], [1417, 303], [1367, 307], [1519, 308], [1486, 316], [1408, 328], [1333, 329], [1473, 331], [1462, 344], [1512, 354], [1420, 358]],
  // the stage: front rim (ellipse), and the warm base points of the five cards
  // the glass ring's visible rims (measured points: left end, centre, right end)
  ringRims: { top: [[78, 393], [800, 318], [1512, 387]], bottom: [[78, 488], [800, 405], [1512, 452]] },
  stageRim: { cx: 792, cy: 778, rx: 780, ry: 72 },
  bases: [[176, 730], [423, 731], [640, 714], [936, 720], [1155, 722], [1397, 728]],
  arrows: [[34, 612], [1552, 612]],
  counter: [803, 868],
};
