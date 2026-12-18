// Fundamentals of Cloud Computing (Microsoft Azure): content from the project PDF.
export default {
  id: 'cloud',
  tags: ['University project', 'Cloud computing', 'December 2022'],
  title: 'Virtualization and Cloud Computing with Microsoft Azure',
  lede: 'Five hands-on builds in Microsoft Azure: a virtual machine, a virtual network with two subnets, a secured SSH connection, blob storage and automated monitoring with alerts.',
  figures: [['Builds', '5', 'From compute to monitoring'], ['Usable addresses', '251', 'Of 254 in each Azure /24 subnet'], ['Virtual machines', '2', 'One in each subnet'], ['Slides', '34', 'Full presentation']],
  blocks: [
    { t: 'head', tag: 'The builds', h: 'From one VM to a monitored cloud', p: 'Cloud computing puts storage, compute and software on demand, reachable from anywhere with a browser. The course explored it build by build.' },
    { t: 'steps', items: [['Compute', 'An Azure VM in its resource group'], ['Network', 'A VNet with two subnets'], ['Secure', 'SSH and a network security group'], ['Store', 'Blob storage with access tiers'], ['Monitor', 'Alerts and an action group']] },
    { t: 'head', tag: 'A closer look', h: 'Where did the missing addresses go?' },
    { t: 'quote', text: 'A /24 network has 254 usable addresses, yet each Azure subnet showed 251. Azure reserves the network address, the default gateway, two addresses that map Azure DNS into the VNet, and the broadcast address.', cite: 'Answer from the VNet build' },
    { t: 'minis', cols: 3, num: false, items: [
      ['Hot tier', 'For data that is used often and must be available immediately.'],
      ['Cool tier', 'For data accessed less often and kept for 30 days or more, at lower storage cost.'],
      ['Archive tier', 'For data rarely or never accessed but kept for history: stored 180 days or more, not available immediately.']] },
    { t: 'head', tag: 'Troubleshooting', h: 'What got in the way' },
    { t: 'minis', cols: 3, num: false, items: [
      ['SSH on a Mac', 'The guide gave no Mac steps, so the build was finished on Windows and the Mac SSH process worked out afterwards. Now it works on both.'],
      ['A different interface', 'The video guide used an older Azure. Three rebuilds later, the written guide matched the current version step by step.'],
      ['Missing resource provider', 'Registering the Microsoft Insights provider on the subscription page unblocked the monitoring build.']] },
  ],
  takeaway: 'In cybersecurity, the cloud plays an important role in every aspect of security.',
  takeawayCite: 'From the conclusion',
  slides: 34,
  more: ['netw191', 'sec285', 'linux'],
};
