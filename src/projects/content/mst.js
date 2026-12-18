// Minimum Spanning Trees: content from the project PDF.
export default {
  id: 'mst',
  tags: ['University project', 'Mathematics', 'October 2025'],
  title: 'Minimum Spanning Trees',
  lede: 'Prim\'s and Kruskal\'s algorithms, written in Python and checked against GraphOnline, finding the cheapest way to connect every point of a weighted network, then finding it again after the network changed.',
  figures: [['Prim\'s', '20 → 16', 'Total cost, before and after'], ['Kruskal\'s', '14 → 10', 'Total cost, before and after'], ['Vertices', '6', 'In the weighted graph'], ['Slides', '12', 'Full presentation']],
  blocks: [
    { t: 'head', tag: 'Two strategies', h: 'Same answer, different routes' },
    { t: 'minis', cols: 2, num: false, items: [
      ['Prim\'s algorithm', 'Grows the tree from a single node, each time connecting the lowest-weight edge from the visited set to an unvisited node.'],
      ['Kruskal\'s algorithm', 'Sorts every edge by weight and adds the smallest one that does not form a cycle, using union-find.']] },
    { t: 'head', tag: 'The method', h: 'Build, verify, change, verify again' },
    { t: 'steps', items: [['Build', 'A weighted graph of six vertices'], ['Compute', 'The MST in Python'], ['Verify', 'The same MST in GraphOnline'], ['Modify', 'Remove an edge, change weights'], ['Re-verify', 'Lower cost, confirmed twice']] },
    { t: 'strip', items: [['Prim\'s · original', '20', 'Python and GraphOnline agree'], ['Prim\'s · modified', '16', 'Edge 0–1 removed, 2–3 → 2, 4–5 → 6'], ['Kruskal\'s · original', '14', 'Python and GraphOnline agree'], ['Kruskal\'s · modified', '10', 'A cheaper tree after the change']] },
    { t: 'quote', text: 'Local weight changes directly affect global network cost.', cite: 'From the analysis' },
    { t: 'head', tag: 'Why it matters', h: 'Real networks run on this', p: 'Greedy algorithms like these minimise cost, distance or energy while keeping every point connected.' },
    { t: 'minis', cols: 3, num: false, items: [
      ['Computer networking', ['The cheapest set of links that still reaches every node']],
      ['Telecommunications', ['Connecting every site with the least cable']],
      ['Infrastructure planning', ['Minimum cost, maximum connectivity']]] },
  ],
  takeaway: 'Both algorithms produced identical minimum spanning trees, confirming their consistency and optimality.',
  takeawayCite: 'From the summary',
  slides: 12,
  more: ['netw191', 'netw310', 'python'],
};
