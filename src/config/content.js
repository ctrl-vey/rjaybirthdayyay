/**
 * CENTRALIZED BIRTHDAY GRAND PRIX CONTENT CONFIGURATION
 * -----------------------------------------------------
 * Edit all text, titles, captions, and personal messages here.
 *
 * Photographs are AUTOMATICALLY detected from:
 *   public/assets/1/  -> Page 1 (The Special Delivery)
 *   public/assets/2/  -> Page 2 (The Birthday Letter)
 *   public/assets/3/  -> Page 3 (The Memory Race Track checkpoints)
 *   public/assets/4/  -> Page 4 (The Pit Stop / Personal Message)
 *   public/assets/5/  -> Page 5 (The Finish Line)
 *
 * The F1 car sprite is loaded from:
 *   public/assets/f1-car.png  (served at /assets/f1-car.png)
 *
 * Each photo in a folder is matched first by exact filename (optional `byFilename`),
 * and otherwise by its position in `items` (1st photo -> items[0], 2nd -> items[1], etc.).
 * Adding or replacing photos in any numbered folder updates the site automatically.
 */

export const SITE_CONFIG = {
  recipientName: '',
  racingNumber: '16',
  carImage: '/assets/f1-car.png',

  pages: [
    { id: 0, folder: '1', shortLabel: 'Delivery' },
    { id: 1, folder: '2', shortLabel: 'Letter' },
    { id: 2, folder: '3', shortLabel: 'Circuit' },
    { id: 3, folder: '4', shortLabel: 'Pit Stop' },
    { id: 4, folder: '5', shortLabel: 'Finish' },
  ],

  // PAGE 1 — THE SPECIAL DELIVERY
  page1: {
    heading: 'A little something for you...',
    prompt: 'Tap to open.',
    stampLabel: 'SPECIAL DELIVERY · GRAND PRIX EDITION',
    galleryHeading: 'Little glimpses inside',
    photos: {
      byFilename: {},
      items: [
        {
          title: 'First Lap',
          caption: 'A favorite little moment',
          message: 'Keeping this one tucked right beside the envelope to start the day off warm.',
        },
        {
          title: 'Golden Hour',
          caption: 'Smiles worth framing',
          message: 'Some days just glow a little brighter when we look back on them.',
        },
        {
          title: 'Little Joy',
          caption: 'Sweetest memories',
          message: 'Every tiny snapshot tells a story I am so glad to hold onto.',
        },
        {
          title: 'Always Warm',
          caption: 'Saved for today',
          message: 'A keepsake to remind you how genuinely appreciated you are.',
        },
      ],
    },
  },

  // PAGE 2 — THE BIRTHDAY LETTER
  page2: {
    eyebrow: 'GRAND PRIX STATIONERY',
    heading: 'Happy Birthday!',
    paragraphs: [
      'Today is all about you. I hope this little surprise makes you smile. You deserve a day filled with happiness, laughter, and beautiful memories.',
      "There's a little journey waiting for you. Ready to take the ride?",
    ],
    ctaLabel: "LET'S GO!",
    galleryHeading: 'Pinned to the letter',
    photos: {
      byFilename: {},
      items: [
        {
          title: 'Polaroid No. 01',
          caption: 'A snapshot of sunshine',
          message: 'One of those moments that makes you smile before you even realize it.',
        },
        {
          title: 'Polaroid No. 02',
          caption: 'Just like that',
          message: 'Simple, genuine, and effortlessly memorable.',
        },
        {
          title: 'Polaroid No. 03',
          caption: 'Worth keeping forever',
          message: 'Every little laugh we share feels like a souvenir.',
        },
        {
          title: 'Polaroid No. 04',
          caption: 'Ready for the next lap',
          message: 'Here is to many more chapters just as sweet as this one.',
        },
      ],
    },
  },

  // PAGE 3 — THE MEMORY RACE TRACK (Checkpoints from public/assets/3/)
  page3: {
    eyebrow: 'BIRTHDAY GRAND PRIX · MEMORY CIRCUIT',
    heading: 'The Memory Race Track',
    subheading: 'Follow the car from the starting grid up through every favorite stop.',
    continueLabel: 'Continue the lap',
    finalStopLabel: 'Head to the Pit Stop',
    photos: {
      byFilename: {},
      items: [
        {
          title: 'Sector 1 · First Spark',
          caption: 'A little memory worth keeping',
          message:
            'Right off the starting line, here is a moment that always brings back the warmest feeling.',
        },
        {
          title: 'Sector 2 · Through the Curves',
          caption: 'Some moments just stay with us',
          message:
            'Even on the winding turns, the best memories are the ones we slowed down to enjoy together.',
        },
        {
          title: 'Sector 3 · Hairpin Glow',
          caption: 'Glad we got to experience this',
          message:
            'If I could bottle up one frame and keep it on my desk forever, it would look just like this.',
        },
        {
          title: 'Sector 4 · The Chicane',
          caption: 'Pure, unfiltered happiness',
          message:
            'Thank you for making ordinary afternoons feel like something worth celebrating.',
        },
        {
          title: 'Sector 5 · Final Sweeper',
          caption: "Here's to more memories together",
          message:
            'Every kilometer with you on the calendar has been a gift I would happily replay.',
        },
        {
          title: 'Sector 6 · Upper Straight',
          caption: 'And many more adventures ahead',
          message:
            'Almost at the pit stop — and there is still so much good waiting just around the next bend.',
        },
      ],
    },
  },

  // PAGE 4 — THE PIT STOP / PERSONAL MESSAGE
  page4: {
    eyebrow: 'BOX BOX · PIT STOP',
    heading: 'A Quiet Pit Stop Note',
    quote: 'Every journey becomes more special because of the people we meet along the way.',
    lines: [
      'Thank you for being one of those rare, wonderful people.',
      'You turn ordinary days into the kind of memories worth framing and keeping.',
      'I hope this new year ahead is gentle with you, generous to you, and full of calm mornings and bright laughs.',
      'May it bring you every single good thing you have been quietly wishing for.',
    ],
    signature: 'With all the warmest wishes,',
    ctaLabel: 'To the finish line',
    galleryHeading: 'Pit-lane keepsakes',
    photos: {
      byFilename: {},
      items: [
        {
          title: 'Pit Lane 01',
          caption: 'Pausing to smile',
          message: 'A reminder to take a breath and celebrate how far you have come.',
        },
        {
          title: 'Pit Lane 02',
          caption: 'The best kind of company',
          message: 'Grateful for every moment we got to share right here.',
        },
        {
          title: 'Pit Lane 03',
          caption: 'Warmest memories',
          message: 'So glad this moment made it into our scrapbook.',
        },
      ],
    },
  },

  // PAGE 5 — THE FINISH LINE
  page5: {
    eyebrow: 'CHECKERED FLAG · LAP COMPLETE',
    heading: 'HAPPY BIRTHDAY!',
    subheading: "Here's to another lap around the sun.",
    closingMessage:
      'May your year ahead be fast when you want adventure, slow when you want peace, and filled with people who adore you.',
    ctaLabel: 'ONE MORE LAP?',
    footerNote: 'Made with love, just for you.',
    galleryHeading: 'Finish-line photobooth',
    photos: {
      byFilename: {},
      items: [
        {
          title: 'Strip No. 01',
          caption: 'Caught in the moment',
          message: 'Three frames of pure joy to close out the lap.',
        },
        {
          title: 'Strip No. 02',
          caption: 'Podium smiles',
          message: 'Definitely a first-place memory in my book.',
        },
        {
          title: 'Strip No. 03',
          caption: 'One for the keepsake box',
          message: 'Saving this strip for every birthday to come.',
        },
      ],
    },
  },
}

export default SITE_CONFIG
