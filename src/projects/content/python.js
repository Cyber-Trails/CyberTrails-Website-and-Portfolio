// Introduction to Programming (Python): content from the project PDF.
export default {
  id: 'python',
  tags: ['University project', 'Programming', 'August 2022'],
  title: 'Introduction to Programming with Python',
  lede: 'A Python project that downloads real weather data from NOAA, stores and queries it with SQL, extracts temperature and humidity, and analyses two summer periods in Rancho Cucamonga, California, with pandas and Excel.',
  figures: [['Average temperature', '67.8 → 75.0°F', 'Period 1 to period 2'], ['Average humidity', '71 → 61%', 'Period 1 to period 2'], ['Hottest reading', '91.04°F', 'Period 2'], ['Slides', '39', 'Full presentation']],
  blocks: [
    { t: 'head', tag: 'The pipeline', h: 'Raw data to an answer', p: 'IoT devices, websites and sensors produce huge amounts of data. It has to be gathered, stored, cleansed, processed and analysed. Each step of this project did one of those.' },
    { t: 'steps', items: [['Install', 'The NOAA SDK, with pip'], ['Plan', 'A flowchart of the logic'], ['Download', 'Weather data from NOAA'], ['Query', 'A database file, read with SQL'], ['Extract', 'Temperature and humidity to CSV'], ['Analyse', 'pandas in Spyder, and Excel']] },
    { t: 'head', tag: 'The analysis', h: 'Four questions for the data' },
    { t: 'minis', cols: 2, items: [
      ['Were the two periods different?', 'Yes. Period 2 averaged about 75°F against 67.8°F in period 1, a clear rise in the 60 to 80°F range.'],
      ['Warmer or wetter?', 'Period 2 was warmer and drier: average humidity fell from about 71% to about 61%.'],
      ['Which period varied more?', 'Box plots of Celsius, Fahrenheit and humidity compared the spread of both periods; period 2 ran from 64.9°F up to 91.04°F.'],
      ['What comes next?', 'Sunny days, warming toward an arid summer peak. Rancho Cucamonga sits inland, far from any large body of water.']] },
    { t: 'quote', text: 'When temperature goes high, humidity goes low, and when the temperature goes lower, humidity goes higher.', cite: 'The finding, backed by a negative correlation coefficient' },
    { t: 'head', tag: 'What it built', h: 'Skills from the project' },
    { t: 'minis', cols: 3, num: false, items: [
      ['Programming', ['Input, processing and output', 'Decisions and iteration', 'Functions and modular design', 'Lists and arrays', 'Input validation and debugging']],
      ['Data', ['Interpreting data from an experiment', 'SQL queries on a database file', 'Data analytics with pandas', 'Charts and box plots']],
      ['Soft skills', ['Problem solving', 'Patience', 'Curiosity']]] },
  ],
  takeaway: 'Data only becomes knowledge once it has been gathered, stored, cleansed, processed and analysed.',
  takeawayCite: 'The idea behind the project',
  slides: 39,
  more: ['sec290', 'traffic', 'cloud', 'mst'],
};
