// Fundamentals of IT and Networking: content from the project PDF.
export default {
  id: 'netw191',
  tags: ['University project', 'Networking', 'October 2022'],
  title: 'Fundamentals of IT and Networking',
  lede: 'Building and securing a small office network in virtual labs: an IPv4 addressing scheme for a SOHO router, connectivity testing between two computers, a Class C network split into subnets, and the router settings that protect a wireless network.',
  figures: [['Default gateway', '192.168.1.1', 'Found with ip route'], ['Subnets', '2 × /25', 'From one Class C block'], ['Usable hosts', '126', 'In each /25 subnet'], ['Slides', '29', 'Full presentation']],
  blocks: [
    { t: 'head', tag: 'Why it matters', h: 'A network strong enough for the IoT', p: 'For devices to exchange data over the internet and turn a flood of sensor data into insight in real time, the network underneath has to be strong.' },
    { t: 'steps', items: [['Address', 'An IPv4 scheme for the SOHO router'], ['Connect', 'Ping between the router and two computers'], ['Subnet', 'A Class C block split in two'], ['Secure', 'Wireless settings on the router']] },
    { t: 'head', tag: 'Subnetting', h: 'One block, two networks', p: 'Two loopback interfaces on the SOHO router, each given an address from a new /25 subnet, then reached from Computer 1.' },
    { t: 'strip', items: [['Subnet 1 · network', '192.168.5.0', 'Hosts .1 to .126 · broadcast .127'], ['Subnet 2 · network', '192.168.5.128', 'Hosts .129 to .254 · broadcast .255'], ['Mask', '/25', '255.255.255.128']] },
    { t: 'head', tag: 'Wireless security', h: 'Closing the easy doors' },
    { t: 'minis', cols: 2, num: false, items: [
      ['Change the default login', 'The factory username and password are admin and admin, published online. Whoever has them gets administrator access to every device on the network.'],
      ['Static or dynamic addresses', 'On a small network, static IP addresses give more control: each device is assigned by hand, so the administrator can monitor them all.'],
      ['MAC filtering', 'Allow and deny rules decide which wireless stations may reach the access point. With "allow" enabled and an empty list, no station can connect.'],
      ['Encrypt the wireless', 'The vendor strongly recommends WPA2-PSK with AES, whose longer keys of 128, 192 or 256 bits make it far harder to break.']] },
    { t: 'quote', text: 'Subnetting was challenging for me at first. I watched countless videos online and attended two huddles. I did so much research, and finally I am able to understand how to divide subnets.', cite: 'From the challenges' },
    { t: 'head', tag: 'What it built', h: 'Skills from the project' },
    { t: 'minis', cols: 3, num: false, items: [
      ['Networks', ['Network reference models', 'IP addressing conventions', 'Subnets and VLANs', 'Protocols and routing']],
      ['Infrastructure', ['Transmission media', 'WAN technologies', 'Security devices and controls', 'Producing a network to a specification']],
      ['Soft skills', ['Problem solving', 'Attention to detail', 'Patience in computational learning']]] },
  ],
  takeaway: 'After this course I decided to pursue a bachelor\'s degree in Information Technology and Networking, specializing in cybersecurity.',
  takeawayCite: 'From the conclusion',
  slides: 29,
  more: ['netw310', 'sec290', 'cloud'],
};
