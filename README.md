# Great Books: Interactive Literary Archive

A static website about four works of literature. Each work is a voxel "world" with a **literary database** (Section A) and a full-screen **Story Mode** (Section B). Story Mode is a playable retelling of the tale with scenes, dialogue, choices and several endings, and it includes the book's mini-game as a challenge:

| World | Work | Story Mode | Built-in challenge | Endings |
|---|---|---|---|---|
| Thebes | *Oedipus Rex*, Sophocles (c. 429 BCE) | The Investigation of Thebes (5 chapters) | The Riddle of the Sphinx | 3 |
| Camelot | *Sir Gawain and the Green Knight*, the Pearl Poet (late 14th c.) | A Year and a Day (4 chapters) | The Chivalry Trial | 4 |
| Lilliput | *Gulliver's Travels*, Jonathan Swift (1726) | The Man-Mountain (5 chapters) | Diplomat in Lilliput | 4 |
| The Gulf Stream | *The Old Man and the Sea*, Ernest Hemingway (1952) | The Eighty-Fifth Day (5 chapters) | Battle in the Gulf Stream | 4 |

**Visitors are guided.** A five-page How to Play tour opens every time the site is opened or refreshed (it can also be reopened from the hero, the nav or `#/guide`). A “How It Works” band sits under the hero, each world page has an A → B guide strip, and Story Mode shows a controls card the first time it opens (the “?” button brings it back). All of this text is in `data.js` under `howItWorks`, `tour`, `storyHelp` and `worldGuide`.

Each story takes about 8–10 minutes. As you play, a **Journal** collects Codex entries (characters, themes, symbols and quotes) drawn straight from that world's Literary Database, and every chapter ends with a "Literary Lens" card that explains what the scene means. Progress saves automatically in the browser.

The site uses plain HTML, CSS and JavaScript. It has no frameworks and no build step, and it contains no image files: all of the voxel art is drawn in code.

## Files

| File | What it holds | Who edits it |
|---|---|---|
| `books.js` | **The literary content.** Context, plot, characters, themes, symbols, quotes, game questions, the comparison matrix, the quote banner and **credits** | Everyone |
| `data.js` | The site text: navigation, hero, "About this archive", How to Play and section labels | Everyone |
| `stories.js` | **The Story Mode scripts**: every scene, line of dialogue, choice and ending for the four stories | Everyone |
| `index.html` | Page structure | Rarely |
| `style.css` | Design tokens and layout | Designers |
| `art.js` | The voxel illustration engine, scenes, story backdrops and characters | Optional |
| `story.js` | The Story Mode engine (runs `stories.js`) | Developers |
| `sound.js` | Story Mode sound: chiptune effects and a music theme for each world, generated live with the Web Audio API (no audio files). Players can mute it or switch effects/music off in Settings | Optional |
| `app.js` | Routing, search and filter, the carousel and the four mini-games | Developers |

## Editing content (no coding needed)

1. Open `books.js` in any text editor (VS Code, Notepad++ or even Notepad).
2. Change the text **between the quotation marks**. Keep the names before the colons (`title:`, `text:` …) exactly as they are.
3. Save the file, then refresh the page in your browser.

Tips:
- Inside a string, use curly quotes (“ ” ‘ ’) rather than straight `"`. A stray straight double quote breaks the file.
- **Credits:** edit the `members` list near the bottom of `books.js`. `workId` links each member to their world (`oedipus`, `gawain`, `gulliver`, `oldman`).
- **Quiz answers:** `answer` is the position of the correct option, **counting from 0**. So `answer: 1` means the second option.
- **Gawain scoring:** each choice has a `delta`. The ending is the first entry in `endings` whose `min` the final score reaches. The poem's own choices (take the challenge, answer the lady courteously, hide the girdle, confess) are meant to land on *Knight of the Green Girdle*.
- **Gulliver scoring:** each choice changes `favor` and `integrity`. Favor ≥ `freedomThreshold` wins freedom, and Integrity ≥ 50 keeps your honor. The two together give four endings.
- **Old Man game:** questions appear in random order. `reelPerCorrect`, `tensionPerWrong` and `relaxPerCorrect` tune the difficulty.
- **Images:** to swap a voxel illustration for a real picture, set `src` on that image in `data.js` (for example `src: "img/hero.webp"`) and keep the `alt` text.

If the page goes blank after an edit, press F12 to open the browser's developer tools. The Console tab shows the line with the typo.

## Editing a story (`stories.js`)

The comment at the top of `stories.js` lists every building block. The short version:

- A chapter is a list of **nodes** that play in order. A node with just `who` and `text` is one line of dialogue (`who` is a character such as `'creon'`; leave it out for the narrator).
- A `choice` node has `options`. Each option can show a `reply` and change things: `add: { temper: 10 }` moves a meter, `set: { cursed: true }` remembers a decision, and `codex: 'theme:Fate and Free Will'` unlocks a Journal entry.
- `next: 'some.id'` jumps to the node with that `id`. `next: '@end'` ends the chapter.
- A `check` node branches: `{ type: 'check', if: 'temper >= 50', then: 'id1', else: 'id2' }`.
- `codex` references must match a name in `books.js` exactly, including curly apostrophes (’). For example `symbol:Oedipus’s Feet`, or `quote:2` for the third quote.
- In the strings, use ’ instead of a straight apostrophe. These strings are wrapped in straight single quotes ('…'), so a straight apostrophe inside one breaks the file.

To test a change, open the world page, choose **Start a new game**, and play the scene you edited. Settings (the gear button) can make text appear instantly. Clearing the site data in your browser resets all saved progress.

## Previewing

Double-click `index.html`. It runs straight from your computer with no server needed.

Addresses inside the site:
- `index.html#/`: the main archive page (`#/worlds`, `#/compare` and `#/credits` jump to those sections)
- `index.html#/world/oedipus` (and `gawain`, `gulliver`, `oldman`): a world page
- `index.html#/guide`: opens the How to Play tour (a handy link to share with your teacher)
- `index.html#/play/oedipus`: Story Mode for that world (it continues a saved game; add `/new` to start over)

## Deploying (free)

**GitHub Pages**
1. Create a public repository and upload all the files in this folder (keep them at the top level).
2. In the repository, go to **Settings → Pages → Build and deployment → Deploy from a branch**, then choose `main` and `/ (root)`.
3. After a minute or so the site is live at `https://<your-username>.github.io/<repo-name>/`.

**Netlify**
1. Go to [app.netlify.com/drop](https://app.netlify.com/drop).
2. Drag this whole folder onto the page. You get a live link immediately, and you can rename it in Site settings.

No build command or settings are needed on either service.

## Accessibility and testing

The site was tested at 360, 768, 1100 and 1440px wide. It is keyboard accessible: Tab and Shift+Tab move between controls, the arrow keys browse world cards and switch tabs, and Escape closes menus and dialogs. Focus rings are always visible, the colours meet AA contrast, and motion is reduced when the visitor's system asks for it. In that case the quote banner also stops rotating by itself.
