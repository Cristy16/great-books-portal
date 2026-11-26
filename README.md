# Great Books: Interactive Literary Archive

A static website about four works of literature. Each work is a voxel "world" with a **literary database** and a **mini-game**:

| World | Work | Mini-game |
|---|---|---|
| Thebes | *Oedipus Rex*, Sophocles (c. 429 BCE) | The Riddle of the Sphinx |
| Camelot | *Sir Gawain and the Green Knight*, the Pearl Poet (late 14th c.) | The Chivalry Trial |
| Lilliput | *Gulliver's Travels*, Jonathan Swift (1726) | Diplomat in Lilliput |
| The Gulf Stream | *The Old Man and the Sea*, Ernest Hemingway (1952) | Battle in the Gulf Stream |

The site uses plain HTML, CSS and JavaScript. It has no frameworks and no build step, and it contains no image files: all of the voxel art is drawn in code.

## Files

| File | What it holds | Who edits it |
|---|---|---|
| `books.js` | **The literary content.** Context, plot, characters, themes, symbols, quotes, game questions, the comparison matrix, the quote banner and **credits** | Everyone |
| `data.js` | The site text: navigation, hero, "About this archive", How to Play and section labels | Everyone |
| `index.html` | Page structure | Rarely |
| `style.css` | Design tokens and layout | Designers |
| `art.js` | The voxel illustration engine and scenes | Optional |
| `app.js` | Routing, search and filter, the carousel and the four games | Developers |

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

## Previewing

Double-click `index.html`. It runs straight from your computer with no server needed.

Addresses inside the site:
- `index.html#/`: the main archive page (`#/worlds`, `#/compare` and `#/credits` jump to those sections)
- `index.html#/world/oedipus` (and `gawain`, `gulliver`, `oldman`): a world page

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
