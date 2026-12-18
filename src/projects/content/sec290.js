// Fundamentals of Infrastructure Security: content from the project PDF.
export default {
  id: 'sec290',
  tags: ['University project', 'Infrastructure security', 'April 2023'],
  title: 'Fundamentals of Infrastructure Security',
  lede: 'Safeguarding infrastructure with real security tools: firewall rules, Snort sensors for intrusion detection, SSL encryption, packet analysis to catch attacks hidden in network traffic, exploiting Microsoft vulnerabilities and live memory analysis.',
  figures: [['Malicious host', '.25.200', 'Identified from packet evidence'], ['Target host', '.25.1', 'On the 192.168.25.0 network'], ['Attack found', 'FIN flood', 'A denial-of-service pattern'], ['Slides', '35', 'Full presentation']],
  blocks: [
    { t: 'head', tag: 'The investigation', h: 'Reading the story behind the packets', p: 'A Wireshark capture, read packet by packet: what each flag, port and time-to-live value says about who is talking and why.' },
    { t: 'steps', items: [['Fingerprint', 'TTL 64 is Linux, 128 is Windows'], ['Probe', 'SYN packets to weak ports 23 and 1723'], ['Response', 'The target answers RST, ACK'], ['Attack', 'URG PSH FIN, then a FIN flood'], ['Verdict', 'Attacker and target named']] },
    { t: 'minis', cols: 2, num: false, items: [
      ['Port 23, Telnet', 'Unencrypted: user names and passwords travel in clear text, and Trojans are known to use this port.'],
      ['Port 1723, PPTP', 'No longer considered secure: easily brute-forced, open to man-in-the-middle and bit-flipping attacks.'],
      ['Suspicious flags', 'URG, PSH and FIN set together push a packet to the front and then close the connection, and the target resets it.'],
      ['A FIN flood', 'A denial-of-service attack meant to consume computing power and saturate bandwidth, usually spoofed.']] },
    { t: 'quote', text: 'Target host: 192.168.25.1. Malicious host: 192.168.25.200.', cite: 'Conclusion of the packet analysis' },
    { t: 'head', tag: 'The toolkit', h: 'Defences put into practice' },
    { t: 'minis', cols: 3, num: false, items: [
      ['Firewall rules', 'Configured with iptables.'],
      ['Intrusion detection', 'Snort sensors deployed to recognise network intrusions.'],
      ['Encryption', 'An SSL/TLS file created and tested.'],
      ['Exploitation', 'Microsoft vulnerabilities exploited in the lab to understand them.'],
      ['Memory forensics', 'Live memory analysis of a running system.'],
      ['Tools', 'Snort, Security Onion, Nmap, Meterpreter and Wireshark.']] },
    { t: 'head', tag: 'The hardest part', h: 'A four-day Wireshark marathon' },
    { t: 'minis', cols: 2, items: [
      ['The challenge', 'Interpreting the packets accurately took more networking than the course had covered.'],
      ['The response', 'Four days of short courses, videos and every resource available, late into the night, until the capture made sense. It awakened a lasting interest in Wireshark.']] },
  ],
  takeaway: 'These skills protect not only the information infrastructure of businesses but also one\'s own perimeter of devices and data.',
  takeawayCite: 'The conclusion, in short',
  slides: 35,
  more: ['sec285', 'tech460', 'netw191'],
};
