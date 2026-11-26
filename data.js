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
  title: "Great Books: Interactive Literary Archive",

  nav: {
    // href values are routes: "#/worlds" scrolls to that section of the landing page.
    links: [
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
    copy: "Four landmark works, from Athenian tragedy to the twentieth-century novella, each with a scholarly database and a mini-game built around the book’s central ideas.",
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
      "Each book is a voxel “world.” Inside you will find a literary database (author and historical context, a plot timeline, characters, themes, symbols and annotated quotations) and a mini-game that tests what you have learned. The Comparative Matrix then lines the four works up side by side, so you can trace how ideas of fate, honor, reason and endurance change across the centuries."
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

  howToPlay: {
    title: "How to Play",
    steps: [
      { title: "Choose a world", text: "Scroll to The Four Worlds, or use the search bar and era chips to narrow the list. Search matches titles, authors, eras and themes (try “pride” or “fate”)." },
      { title: "Read the database", text: "Section A is the Literary Database. Use the jump chips to move between context, plot, characters, themes, symbols and quotes." },
      { title: "Play the mini-game", text: "Section B is the mini-game. Each one is built on the book’s central ideas, so reading Section A first will help you win." },
      { title: "Compare the works", text: "Back on the main page, the Comparative Matrix sets all four books side by side. Columns that don’t match your current filter fade out." }
    ],
    note: "Everything works with a keyboard: Tab moves between controls, Enter or Space activates them, and the arrow keys browse the world cards."
  },

  worlds: {
    label: "The Four Worlds",
    intro: "Each portal opens a book’s world: a literary database and a mini-game.",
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
    tabGame: "Section B — Mini-Game",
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
