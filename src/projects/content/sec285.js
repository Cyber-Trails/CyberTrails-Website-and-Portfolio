// Information System Security: content from the project PDF.
export default {
  id: 'sec285',
  tags: ['University project', 'Information security', 'IT governance', 'February 2023'],
  title: 'Information System Security',
  lede: 'Principles of information security tested in live virtual labs: encrypting and shredding files, hardening a Linux server with a firewall, adding multifactor authentication, scanning for vulnerabilities, and writing a Bring Your Own Device (BYOD) security policy for personal devices at work, an exercise in IT governance.',
  figures: [['Protects', 'C · I · A', 'Confidentiality, integrity, availability'], ['Scanning tools', '3', 'Nmap, Wireshark, Netcat'], ['Default firewall policy', 'DROP', 'Every unmatched packet refused'], ['Slides', '27', 'Full presentation']],
  blocks: [
    { t: 'head', tag: 'The goal', h: 'Prevent the loss of confidentiality, integrity and availability', p: 'Data breaches, fraud and cyberattacks grow more common as we rely more on technology. Each lab put one defence into practice.' },
    { t: 'minis', cols: 3, num: false, items: [
      ['Encryption', 'Data at rest encrypted with GNU Privacy Guard using a passphrase, then decrypted again, with a new public and private key pair generated.'],
      ['Secure deletion', 'Files destroyed with shred: overwritten several times, finished with zeros, then truncated and removed.'],
      ['A firewall', 'A stateless iptables firewall hardened the Linux server: with the default INPUT policy set to DROP, any incoming packet that matches no rule is dropped.'],
      ['Multifactor authentication', 'A verification code required at login, configured in the common-auth file.'],
      ['Vulnerability assessment', 'The server scanned with Nmap from Kali, traffic read with Wireshark, SSH connections checked with Netcat.'],
      ['A BYOD policy', 'Technical and administrative controls for employees who bring their own devices to work, written up as a full security policy (see IT governance below).']] },
    { t: 'quote', text: 'With progress comes danger, unfortunately. However, it also leads to growth, explorations and innovations.', cite: 'From the conclusion' },
    { t: 'head', tag: 'IT governance', h: 'Writing the BYOD security policy', p: 'A policy turns security goals into rules people can follow. This part of the project was writing one: the controls and guidelines for personal devices that reach company network resources. It was written for a fictional organization, ABC Corporation, starting from a free-use policy template that was updated and restructured into a new format.' },
    { t: 'strip', items: [['Password length', '12+', 'Upper and lower case, numbers and symbols'], ['Password change', '90 days', 'No reuse of the last ten'], ['Idle lock', '5 min', 'Password or PIN to unlock']] },
    { t: 'minis', cols: 3, num: false, items: [
      ['Purpose and scope', 'Protects the confidentiality, integrity and availability of company data on personal devices. It covers employees, contractors, board members and volunteers, who must agree in writing before connecting a device.'],
      ['Threats it answers', ['Data corruption and data loss', 'Phishing and social engineering', 'Malware and ransomware', 'Network attacks and insider threats']],
      ['Devices and use', 'Laptops, tablets and phones may join the program after IT installs and configures the security software. It sets acceptable use, an approved app list, and apps only from official stores.'],
      ['Device security', ['Strong passwords, idle lock, lockout after five failed logins', 'No rooted or jailbroken devices', 'Remote wipe of company data', 'Containers that keep business and personal data apart']],
      ['Assessment and audits', 'Before approval a device is checked for disk encryption, antivirus, a clean malware scan, a firewall, a VPN and current patches. The InfoSec team then audits regularly and investigates any compromised device.'],
      ['Standards behind it', ['NIST SP 800-46 on BYOD and remote access', 'NIST SP 800-124 and SP 800-163 on mobile devices and apps', 'Sarbanes-Oxley and GDPR']]] },
    { t: 'head', tag: 'Troubleshooting', h: 'What got in the way' },
    { t: 'minis', cols: 3, num: false, items: [
      ['A trapped cursor', 'The mouse stuck outside the virtual machine; resizing windows and changing resolution failed. Capturing and releasing keyboard and mouse with Ctrl+Alt+Left fixed it.'],
      ['An outdated guide', 'The video guide was built on a different platform, so the written guide was followed side by side with it.'],
      ['Lab time-outs', 'The lab timed out early, so the project was repeated until the commands were familiar and finished sooner.']] },
    { t: 'head', tag: 'What it built', h: 'Skills from the project' },
    { t: 'minis', cols: 3, num: false, items: [
      ['Threats', ['Types of malware', 'Social engineering attacks', 'The Caesar cipher']],
      ['Defence', ['Encryption, decryption and shredding with GPG', 'Hardening a server with iptables', 'Multifactor authentication']],
      ['Assessment', ['Network security analysis', 'Vulnerability scanning', 'Writing a BYOD security policy', 'IT governance and compliance with NIST, GDPR and Sarbanes-Oxley']]] },
  ],
  takeaway: 'SEC 285 ignited the fire to press on and pursue security: to help limit the risk of a breach, defend against threats, and recognize and respond to attacks.',
  takeawayCite: 'The conclusion, in short',
  slides: 27,
  more: ['sec290', 'upland', 'tech460'],
};
