// Smart Home and Automation System (IoT): content from the project PDF.
export default {
  id: 'smarthome',
  links: [['View on GitHub', 'https://github.com/Cyber-Trails/Arduino-Smart-Home-Automation']],   // public repo (Loy, 2026-11-13)
  tags: ['University project', 'Internet of Things', 'February 2022'],
  title: 'Smart Home and Automation System',
  lede: 'A home security prototype, first simulated in Tinkercad, then built on a breadboard and coded in C++ on an Arduino Mega 2560: a door sensor, an intruder alarm and a light that switches itself on in the dark.',
  figures: [['Controller', 'Mega 2560', 'Arduino, coded in C++'], ['Sensors', '3', 'Door, distance and light'], ['Hardware faults', '5', 'Found and fixed'], ['Slides', '29', 'Full presentation']],
  blocks: [
    { t: 'head', tag: 'What it does', h: 'A house that watches itself' },
    { t: 'minis', cols: 3, num: false, items: [
      ['Door sensor', 'Checks whether the door is open or closed.'],
      ['Intruder alarm', 'A distance sensor watches for anyone approaching. At the closest programmed distance it turns a red light on and sounds an alert.'],
      ['Automatic light', 'A photoresistor senses darkness and switches the light on, the way a night light does.']] },
    { t: 'head', tag: 'How it was built', h: 'From simulation to circuit' },
    { t: 'steps', items: [['Simulate', 'The circuit planned in Tinkercad'], ['Code', 'C++ in the Arduino IDE'], ['Build', 'Breadboard and Mega 2560'], ['Test', 'Thresholds, lights and alerts']] },
    { t: 'head', tag: 'Troubleshooting', h: 'What broke, and how it was fixed' },
    { t: 'minis', cols: 3, num: false, items: [
      ['Dead LEDs', 'Two blue LEDs stayed dark although the code was correct. A tester showed they were faulty.'],
      ['Faulty photoresistor', 'Wiring, code and upload were each checked before a new photoresistor solved it.'],
      ['Tangled wiring', 'The wires were too short, so the breadboard was redesigned to keep every connection neat and traceable.'],
      ['Short USB cable', 'Replaced with a longer one to move freely around the system.'],
      ['Unknown parts', 'Each component was labelled and studied before it went into the circuit.']] },
    { t: 'quote', text: 'I see more clearly how urgent and critical it is to protect information systems, and how digitized hardware and network all play together to carry out the goal.', cite: 'From the conclusion' },
    { t: 'head', tag: 'What it taught', h: 'People, places, data and devices' },
    { t: 'minis', cols: 3, num: false, items: [
      ['Internet of Things', ['How people, places, data and devices work together', 'Connecting devices to each other', 'Observation, monitoring and network awareness']],
      ['Electronics', ['Basic electronic parts and what they do', 'Testing components', 'Circuit design in Tinkercad']],
      ['Code', ['C++ for the Arduino Mega 2560', 'The Arduino IDE', 'Programmed thresholds and alerts']]] },
  ],
  takeaway: 'Hardware, software, network, and me.',
  takeawayCite: 'How the project summed itself up',
  slides: 29,
  more: ['traffic', 'tech460', 'ciphlet'],
};
