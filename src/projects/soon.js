// "Coming soon" for the pages that are not built yet (CIPHER, Publications, Contact, Resume): the same living stage, one glass
// card with a short note, and the places a visitor can go in the meantime. Each page names itself: <body data-soon="contact">.
import { createScrollStage } from '../engine/scrollstage.js';
const arrow = '<svg viewBox="0 0 16 16"><path d="M5 11L11 5M6 5h5v5"/></svg>';
const PAGES = {
  cipher: { tag: 'CIPHER', h: 'His own page is on its way', p: 'A security-first personal AI system I designed around persistent identity, human authority, and controlled autonomy. Prototype I, in active development.',
    links: [['Meet CIPHER on the Projects page', 'project-cipher.html'], ['Read about CIPHER on Medium', 'https://medium.com/@cybertrails/cipher-23f86a9f1140']] },
  publications: { tag: 'Publications', h: 'Articles are on their way here', p: 'Until this page opens, my articles are on Medium.',
    links: [['Read on Medium', 'https://medium.com/@cybertrails']] },
  contact: { tag: 'Contact', h: 'This page is on its way', p: 'In the meantime, you can reach me by email or find my work on GitHub.',
    links: [['info.cybertrails@gmail.com', 'mailto:info.cybertrails@gmail.com'], ['GitHub', 'https://github.com/Cyber-Trails']] },
  resume: { tag: 'Resume', h: 'My resume is coming soon', p: 'In the meantime, my certifications and badges are on the Credentials page.',
    links: [['Credentials', 'credentials.html'], ['Projects', 'projects.html']] },
};
const K = document.body.dataset.soon, C = PAGES[K];
document.title = `${C.tag} · Mildred Owens`;
document.getElementById('page').innerHTML = `
  <section class="hero soon">
    <div data-rv=".1"><span class="tag" data-gl="tag">${C.tag} · Coming soon</span></div>
    <h1 data-words data-rv=".2">${C.h}</h1>
    <p data-rv=".5">${C.p}</p>
    <div class="acts" data-rv=".7">${C.links.map(([t, h], i) => `<a class="btn" data-gl="${i ? 'btn2' : 'btn'}" href="${h}"${h.startsWith('http') ? ' target="_blank" rel="noopener"' : ''}>${t} ${arrow}</a>`).join('')}</div>
  </section>
  <section id="floor" class="floor"><footer class="foot"><span>© 2026 Mildred Owens · All rights reserved.</span><span>CyberTrails</span></footer></section>`;
createScrollStage({ canvas: document.getElementById('ss-gl'), field: { kind: 'edges' }, light: [793, 120] }).catch((e) => console.error(e));
