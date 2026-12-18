// Introduction to Operating Systems (Linux): content from the project PDF.
export default {
  id: 'linux',
  tags: ['University project', 'Operating systems', 'June 2022'],
  title: 'Introduction to Operating Systems: Linux',
  lede: 'Produce a virtual machine with an operating system for the Internet of Things. Six modules of hands-on Linux inside a virtual machine: the file system, shell scripts, users and groups, network configuration and system monitoring.',
  figures: [['Modules', '6', 'From the file system to monitoring'], ['Environments', '2', 'Oracle VirtualBox and Azure Labs'], ['DHCP messages traced', '4', 'Discover, offer, request, acknowledge'], ['Slides', '28', 'Full presentation']],
  blocks: [
    { t: 'head', tag: 'The project', h: 'The kernel behind the revolution', p: 'Behind every wave of new technology is an open-source kernel that has been creating wonders for years. This project learned it inside a virtualized environment, the foundation for virtualization and cloud computing.' },
    { t: 'steps', items: [['File system', 'Navigate, create, copy, remove, locate'], ['Shell scripts', 'Permissions and a permanent PATH'], ['Administration', 'Add, test and remove users and groups'], ['Networking', 'IP configuration, interfaces, utilities'], ['Monitoring', 'Processes, user activity, bandwidth']] },
    { t: 'head', tag: 'In the terminal', h: 'What the commands revealed' },
    { t: 'minis', cols: 2, num: false, items: [
      ['Relative and absolute paths', 'An absolute path starts at the root, /. A relative path starts from the current directory and never begins with /.'],
      ['Script permissions', 'Read and write for the owner and the group, read only for everyone else, and no execute until the permissions were changed.'],
      ['A DHCP conversation', 'Releasing and renewing the address showed the four DHCP messages: DHCPDISCOVER, DHCPOFFER, DHCPREQUEST and DHCPACK.'],
      ['Who really ran it', 'Process accounting showed root, not the student account: sudo means "superuser do", so the superuser ran the command.']] },
    { t: 'quote', text: 'Linux is case sensitive, and during the hands-on labs I had some errors due to misspelled words or a missed letter. It was a challenge to be extra cautious and precise.', cite: 'From the challenges' },
    { t: 'head', tag: 'Recovery', h: 'When the virtual machine failed' },
    { t: 'minis', cols: 2, items: [
      ['The failure', 'After module 5, Ubuntu on VirtualBox stopped launching and stayed blank. A repair would most likely have overwritten the files.'],
      ['The fix', 'A fresh start on Azure Labs and all six modules completed again: tedious, but every command was reviewed a second time.']] },
    { t: 'head', tag: 'What it built', h: 'Skills from the project' },
    { t: 'minis', cols: 3, num: false, items: [
      ['Systems', ['Virtual machines in Azure Labs and VirtualBox', 'Key features of the Linux OS', 'The Linux file system']],
      ['Administration', ['Shell scripts and file permissions', 'Users and groups in the CLI', 'Network configuration and utilities']],
      ['Security', ['Monitoring processes and user activity', 'Watching network bandwidth', 'Identifying and mitigating security risks']]] },
  ],
  takeaway: 'Linux can be intimidating. With practice and diligence it becomes a skill to offer, and it stays part of the goal on the path to cybersecurity engineering.',
  takeawayCite: 'The conclusion, in short',
  slides: 28,
  more: ['netw191', 'sec290', 'cloud'],
};
