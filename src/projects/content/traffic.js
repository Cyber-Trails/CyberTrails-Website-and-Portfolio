// IoT Multi Traffic Controller Prototype: content from the project PDF, plus the demo video.
export default {
  id: 'traffic',
  links: [['View on GitHub', 'https://github.com/Cyber-Trails/ESP32-IoT-Traffic-Control-System']],   // public repo (Loy, 2026-11-13)
  tags: ['University project', 'Internet of Things', 'April 2022'],
  title: 'IoT Multi Traffic Controller Prototype',
  lede: 'An IoT device that simulates a multiple traffic controller system, built with an ESP32 microcontroller, a web server and a smart sensor: two sets of traffic lights, a walk button, an LCD countdown and an emergency override.',
  figures: [['Microcontroller', 'ESP32', 'With a web server and a smart sensor'], ['Walk countdown', '10 s', 'On the LCD, with a buzzer'], ['Light sets', '2', 'Plus a blue emergency light'], ['Slides', '39', 'Full presentation']],
  blocks: [
    { t: 'head', tag: 'How it runs', h: 'One cycle, three states' },
    { t: 'steps', items: [['Cycle', 'Red, yellow, green'], ['Button pressed', 'Both red lights flash'], ['Walk', 'LCD counts down 10 seconds'], ['Resume', 'The cycle starts again']] },
    { t: 'head', tag: 'The IoT part', h: 'An emergency override' },
    { t: 'quote', text: 'Upon triggering the IoT signal, all traffic from all directions will see a red light and a flashing blue light.', cite: 'Emergency personnel get access to the traffic light control' },
    { t: 'head', tag: 'The demo', h: 'See it running' },
    { t: 'video', src: 'assets/portfolio/traffic/traffic-demo.mp4', poster: 'assets/portfolio/traffic/traffic-demo-poster.webp', caption: 'Demo video: troubleshooting the momentary tactile switch button.' },
    { t: 'head', tag: 'Troubleshooting', h: 'What broke, and how it was fixed' },
    { t: 'minis', cols: 3, num: false, items: [
      ['No connection', 'Neither computer saw the board. Cables were checked and drivers reinstalled; the kit\'s two micro USB-B cords carried power but no data. An old tablet cord worked, after a reboot.'],
      ['Red lights would not flash', 'Testing with a meter found three bad tactile buttons and two faulty wires. With a good button, a press and hold puts it into the closed state.'],
      ['A ticking buzzer', 'It pulsed instead of alerting. Its longer leg was moved to the positive rail and it produced a loud, steady alert.']] },
    { t: 'head', tag: 'What it built', h: 'Skills from the project' },
    { t: 'minis', cols: 3, num: false, items: [
      ['Identify', ['The resources needed for a smart traffic controller', 'Electronic components and what they do', 'Numbering systems and Boolean logic']],
      ['Build and test', ['A smart traffic light controller', 'Standard tests and measurements', 'Interpreting the results']],
      ['Connect', ['Networking a digital device in the IoT', 'Securing it', 'Operating it end to end']]] },
  ],
  takeaway: 'Identifying, testing, building and operating a simulated multiple traffic controller: the basics of electronics, learned by hand.',
  takeawayCite: 'The conclusion, in short',
  slides: 39,
  more: ['smarthome', 'tech460', 'python'],
};
