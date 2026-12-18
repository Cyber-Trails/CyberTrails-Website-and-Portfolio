// Ciphlet Prototype 1: content from the project PDF (a photo-led engineering case study).
export default {
  id: 'ciphlet',
  tags: ['Personal project', 'AI and hardware', 'October 2026'],
  title: 'Ciphlet Prototype 1',
  lede: 'From a Raspberry Pi 5 to a conversational AI learning companion: hardware, software, AI, voice and troubleshooting, built and tested on real hardware.',
  figures: [['Hardware', 'Raspberry Pi 5', '8 GB RAM, NVMe storage'], ['Intelligence', 'Local + cloud', 'Works offline on the Pi'], ['Voice', 'Wake to reply', 'Tested end to end'], ['Slides', '13', 'Full presentation']],
  blocks: [
    { t: 'quote', text: 'Could a compact physical device become a cybersecurity learning companion, not merely a chatbot on a screen?', cite: 'The problem behind the project' },
    { t: 'minis', cols: 2, label: 'At a glance', num: false, items: [
      ['Voice first', 'Approachable, spoken interaction.'],
      ['A tutor', 'Learning and cybersecurity tutoring as the product goal.'],
      ['Local intelligence', 'It keeps working when cloud access is unavailable.'],
      ['Honest boundaries', 'A clear line between verified features and future design.']] },
    { t: 'head', tag: 'The build', h: 'From parts to conversation' },
    { t: 'steps', items: [['Assemble', 'Pi 5, storage, cooling, audio'], ['Enclose', 'Fit, cables, airflow, service'], ['Install', 'Python runtime and the app'], ['Converse', 'Real dialogue on the Pi'], ['Go local', 'A small model on the device']] },
    { t: 'head', tag: 'The hard part', h: 'Voice engineering' },
    { t: 'minis', cols: 2, num: false, items: [
      ['Verified', ['Microphone capture and resampling', 'Speech transcription', 'Spoken output through the speaker', 'Wake, speech, reply, end to end', 'Multi-turn standby']],
      ['Still needs careful claims', ['Wake reliability in noisy rooms', 'Interruptions across situations', 'Echo and false activations', 'A production-level voice experience']]] },
    { t: 'head', tag: 'Troubleshooting', h: 'What failed, and what it taught' },
    { t: 'minis', cols: 2, num: false, items: [
      ['Audio sampling', 'A 16 kHz capture failed on hardware that supported 44.1 and 48 kHz.'],
      ['Echo', 'The speaker could trigger the microphone; detection needed calibration on the real Pi.'],
      ['Conversation memory', 'A correct history file did not guarantee that the model used the context correctly.'],
      ['A model that misnamed itself', 'It confidently claimed to be a different model than the one the runtime evidence showed.']] },
  ],
  takeaway: 'Verify on real hardware, preserve the debugging trail, describe limitations accurately, and never confuse a working component with a fully verified system.',
  takeawayCite: 'The biggest takeaway',
  slides: 13,
  more: ['tech460', 'smarthome', 'traffic'],
};
