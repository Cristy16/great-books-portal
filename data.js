/* ==========================================================================
   Great Books — data.js : SITE TEXT
   This file holds the words that frame the site: navigation, hero, the
   "About this archive" block, the How to Play dialog and section labels.

   The literary content (context, plot, characters, themes, symbols,
   quotes, mini-game questions, comparison matrix, quote banner and
   CREDITS) lives in books.js.

   IMAGES use { src, alt, art }:
     - leave src "" to show the built-in voxel illustration named by `art`
     - or set src to an image path ("img/hero.webp") to use a real picture
   ========================================================================== */

window.SITE = {
  name: "Great Books",
  title: "Read. Play. Explore. | Four Great Books Worlds",

  nav: {
    // href values are routes: "#/worlds" scrolls to that section of the landing page.
    links: [
      { label: "How to Play", href: "#/guide" },
      { label: "Worlds", href: "#/worlds" },
      { label: "Compare", href: "#/compare" },
      { label: "Credits", href: "#/credits" }
    ],
    cta: { label: "Start Exploring", href: "#/worlds" }
  },

  hero: {
    eyebrow: "A Great Books Archive",
    headline: ["Read", "Play", "Explore"],
    accentIndex: 2, // which line is green and gets the sprout
    copy: "Four landmark works, from Athenian tragedy to the twentieth-century novella. Each one has a scholarly database and a playable Story Mode where you make the choices the characters face.",
    primary: { label: "Explore the Worlds", href: "#/worlds" },
    secondary: { label: "How to Play" },
    image: {
      src: "",
      alt: "A voxel island divided into four regions: a Greek temple with the Sphinx, a snowy castle with the Green Knight, a beach where a giant lies tied among tiny houses, and a Cuban fishing village with a skiff and a leaping marlin.",
      art: "island"
    }
  },

  about: {
    eyebrow: "About This Archive",
    heading: "Twenty-four centuries, four worlds",
    paragraphs: [
      "This archive is a group project for our Great Books course. It gathers four works that span roughly 2,400 years of Western literature: Sophocles’ Oedipus Rex (c. 429 BCE), the anonymous Sir Gawain and the Green Knight (late 14th century), Jonathan Swift’s Gulliver’s Travels (1726) and Ernest Hemingway’s The Old Man and the Sea (1952).",
      "Each book is a voxel “world.” Inside you will find a literary database (author and historical context, a plot timeline, characters, themes, symbols and annotated quotations) and a Story Mode: a playable retelling of the book with choices, challenges and several endings. The Comparative Matrix then lines the four works up side by side, so you can trace how ideas of fate, honor, reason and endurance change across the centuries."
    ],
    // The timeline strip under the About text. `workId` links to a world.
    timeline: [
      { year: "c. 429 BCE", workId: "oedipus" },
      { year: "c. 1375–1400", workId: "gawain" },
      { year: "1726", workId: "gulliver" },
      { year: "1952", workId: "oldman" }
    ],
    link: { label: "How to use this site", action: "howto" },
    image: {
      src: "",
      alt: "A reader stands on top of a stack of giant voxel books in a meadow, next to a small grass-block companion and a glowing lantern.",
      art: "library"
    },
    inset: {
      src: "",
      alt: "A small grass-block creature with a leaf sprout on its head, standing on a floating island beside a potted seedling.",
      art: "critter"
    }
  },

  /* ---------- How to use the site ----------
     howItWorks: the four step cards under the hero (always visible).
     tour: the Welcome Tour that opens every time the site loads, and from
           any "How to Play" button or the #/guide link. `art` is a voxel
           scene name; `show` adds a built-in illustration ("worlds" or "story").
     storyHelp: the controls card shown the first time someone plays a story,
           and from the "?" button inside Story Mode.
     worldGuide: the strip under each world's title. */
  howItWorks: {
    label: "How It Works",
    intro: "Four steps, about fifteen minutes per world.",
    steps: [
      { icon: "book", title: "Pick a world", text: "Choose one of the four books below, or search by title, author, theme or era." },
      { icon: "scroll", title: "Read Section A", text: "The Literary Database: context, plot, characters, themes, symbols and quotes." },
      { icon: "star", title: "Play the story", text: "Section B opens Story Mode. Make the choices, face the challenge, reach an ending." },
      { icon: "quote", title: "Compare", text: "The Comparative Matrix lines all four books up side by side." }
    ],
    tourButton: "Take the 1-minute tour",
    jumpButton: "Jump into a story"
  },

  tour: {
    title: "How to Play",
    skip: "Skip tour",
    finish: "Start Exploring",
    jumpLabel: "Or jump straight into a story:",
    pages: [
      {
        kicker: "Welcome · A Great Books group project",
        title: "Presented by",
        // members: true lists the group from the `members` list in books.js
        members: true,
        text: "Each of us led one world. Together they turn four Great Books into voxel worlds you can read and play, covering about 2,400 years of literature.",
        art: "island"
      },
      {
        kicker: "Step 1",
        title: "Pick a world",
        text: "Scroll to The Four Worlds and press Explore & Play on any book. The search bar and era chips narrow the list (try “fate” or “pride”).",
        show: "worlds"
      },
      {
        kicker: "Step 2 · Section A",
        title: "Read the Literary Database",
        text: "Every world opens on its database. Use the jump chips to move between the six sections. This is where the scholarship lives, and the story will quiz you on it.",
        points: ["Author & Historical Context", "Plot Summary", "Major Characters & Roles", "Core Themes & Motifs", "Key Symbols & Meanings", "Notable Quotes, with analysis"],
        art: "library"
      },
      {
        kicker: "Step 3 · Section B",
        title: "Play the story",
        text: "Press Play the story to open Story Mode, a full-screen retelling of the book in about 10 minutes. Here is what you will see:",
        show: "story"
      },
      {
        kicker: "Step 4",
        title: "Compare, and finish",
        text: "Back on the main page, the Comparative Matrix sets the four books side by side across eight aspects, from era to ending. Each story has three or four endings, so play again and fill in your Journal.",
        art: "panorama"
      }
    ],
    // Numbered callouts on the Story Mode illustration (tour page 4).
    storyCallouts: [
      { title: "Dialogue", text: "Click, or press Space or Enter, to continue." },
      { title: "Choices", text: "Click an answer, or press 1, 2 or 3." },
      { title: "Meters", text: "Your choices move them, and they decide your ending." },
      { title: "Journal", text: "Collects characters, themes, symbols and quotes from Section A." },
      { title: "Challenges", text: "The book’s mini-game, plus press-and-hold moments. Relaxed timing is in Settings." },
      { title: "Endings", text: "Each one compares your path with what happens in the book. Progress saves automatically." }
    ]
  },

  storyHelp: {
    title: "How to Play",
    intro: "You make the choices in this retelling. Here are the controls:",
    rows: [
      { key: "▼", title: "Continue", text: "Click the text or the Continue button, or press Space or Enter." },
      { key: "1", title: "Choose", text: "Click an option or press its number. Your choices move the meters in the corner." },
      { key: "★", title: "Challenges", text: "Some scenes run the book’s mini-game. Others ask you to press and hold a button: let go too early and you flinch." },
      { key: "⚙", title: "Settings", text: "Change the text speed, or turn on Relaxed timing to remove time limits." },
      { key: "▤", title: "Journal", text: "Every theme, symbol and quote you unlock is saved here, with its full entry from Section A." },
      { key: "←", title: "Exit any time", text: "Progress saves automatically. Come back and choose Continue the story." }
    ],
    begin: "Got it, begin",
    resume: "Back to the story"
  },

  worldGuide: {
    a: "Read the database",
    b: "Play the story (about 10 min)",
    note: "Journal entries in the story come from Section A.",
    link: "How to play"
  },

  worlds: {
    label: "The Four Worlds",
    intro: "Each portal opens a book’s world: a literary database and a playable Story Mode.",
    searchLabel: "Search the archive",
    searchPlaceholder: "Title, author, theme or era…",
    cardButton: "Explore & Play",
    empty: "No worlds match that search. Try another word, or reset the filters."
  },

  matrix: {
    label: "Comparative Matrix",
    intro: "Read across a row to compare all four works on one point, or down a column to see one work whole."
  },

  world: {
    back: "Back to Archive",
    tabDatabase: "Section A — Literary Database",
    tabGame: "Section B — Story Mode",
    sections: {
      context: "Author & Historical Context",
      plot: "Plot Summary",
      characters: "Major Characters & Roles",
      themes: "Core Themes & Motifs",
      symbols: "Key Symbols & Meanings",
      quotes: "Notable Quotes"
    }
  },

  credits: {
    label: "Credits",
    intro: "Researched, written and built by our group. Each member led one world."
  },

  styleGuide: {
    palette: [
      { name: "Grass", hex: "#6BAF5D" },
      { name: "Dirt", hex: "#B57A4E" },
      { name: "Cream", hex: "#F5E6D3" },
      { name: "Sky", hex: "#A7D8FF" },
      { name: "Ink", hex: "#2B2B2B" }
    ],
    fonts: {
      heading: { name: "Silkscreen", role: "Headings" },
      body: { name: "Inter", role: "Body & UI" }
    }
  },

  sources: "Quotations: Sophocles trans. R. C. Jebb (1887); Sir Gawain from MS Cotton Nero A.x with editors’ glosses; Swift, 1735 edition; Hemingway quoted briefly for educational commentary. All voxel art is original."
};
