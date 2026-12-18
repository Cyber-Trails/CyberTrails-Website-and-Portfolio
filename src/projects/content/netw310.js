// Wired, Optical and Wireless Communications: content from the project PDF.
export default {
  id: 'netw310',
  tags: ['University project', 'Communications', 'February 2024'],
  title: 'Wired, Optical and Wireless Communications',
  lede: 'How data really travels: AM signals worked out by equation and seen on a spectrum analyzer, digital sampling and line codes, the rules of structured cabling, antenna gain, free-space path loss and bit errors over fading channels, analysed in MATLAB.',
  figures: [['Carrier', '100 kHz', 'Modulated by a 10 kHz signal'], ['Path loss', '43.13 dB', 'Over 20 m at 2.4 GHz'], ['Distance doubled', '+6 dB', 'Path loss, confirmed by calculation'], ['Slides', '29', 'Full presentation']],
  blocks: [
    { t: 'head', tag: 'The journey', h: 'From a signal to a link' },
    { t: 'steps', items: [['Modulation', 'AM signals and their spectrum'], ['Digitising', 'Sampling and line codes'], ['Cabling', 'Twisted pair, plenum, risers'], ['Antennas', 'Gain and path loss'], ['Errors', 'Bit error rate by channel']] },
    { t: 'head', tag: 'Findings', h: 'What the numbers showed' },
    { t: 'minis', cols: 2, num: false, items: [
      ['Sampling', 'More samples per second represent a signal more accurately but raise the data rate. Sample at least twice the highest frequency, the Nyquist rule, or the signal distorts.'],
      ['Line codes', 'Manchester encoding changes voltage in the middle of every bit, doubling the signalling rate, so it needs more bandwidth than unipolar NRZ.'],
      ['Twisted pair', 'The twists cancel crosstalk between wires. Keep UTP cable 8 to 12 inches from 110-volt power lines.'],
      ['Antennas', 'For the same dish, lower frequencies focus better; for the same frequency, a larger dish gives higher gain.']] },
    { t: 'strip', items: [['20 metres', '43.13 dB', 'Free-space path loss at 2.4 GHz'], ['40 metres', '49.13 dB', 'About 6 dB more'], ['80 metres', '55.13 dB', 'About 6 dB more again']] },
    { t: 'quote', text: 'At a 10 dB signal-to-noise ratio, about 3 in 100 bits arrive in error on the Rician channel, against 3 in a million on the AWGN channel: a factor of 10,000.', cite: 'Bit error rate of PSK over two channels' },
    { t: 'head', tag: 'What it built', h: 'Skills from the project' },
    { t: 'minis', cols: 3, num: false, items: [
      ['Analysis', ['MATLAB through Citrix', 'A virtual oscilloscope and spectrum analyzer', 'Graphing radio frequencies in Desmos']],
      ['Transmission', ['Analog and digital transmission', 'Transmission lines and optical links', 'Wave propagation in wireless']],
      ['Troubleshooting', ['Testing equipment', 'Sources of interference', 'Reducing electromagnetic interference']]] },
  ],
  takeaway: 'Secure and efficient communication systems matter in an interconnected world, and this knowledge carries into addressing security concerns in communication systems.',
  takeawayCite: 'The conclusion, in short',
  slides: 29,
  more: ['netw191', 'mst', 'sec290'],
};
