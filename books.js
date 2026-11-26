/* =====================================================================
   GREAT BOOKS: INTERACTIVE LITERARY ARCHIVE — CONTENT DATABASE
   ---------------------------------------------------------------------
   Restored from the original Great Books build. Exposes window.ARCHIVE.
   Group members: edit the text in this file to change the literary
   content and game data.

   Tips:
   • Keep each entry's structure (the property names) the same.
   • Strings use double quotes "..."; use curly quotes “ ” or ’ inside them.
   • For quiz questions, `answer` is the index of the correct option,
     starting at 0 (first option = 0, second = 1, ...).
   ===================================================================== */

window.ARCHIVE = {
  course: {
    title: "Great Books: Interactive Literary Archive",
    tagline: "Four works, two and a half millennia, one enduring question: what does it mean to be human when the world tests you?",
    overview:
      "This archive gathers four landmark works of the Western literary tradition — from Athenian tragedy to the twentieth-century novella. Each portal pairs a scholarly database (context, plot, characters, themes, symbols and quotations) with a mini-game designed around that book’s central ideas. Read the dossier, then play to test what you have learned. Use the search bar to filter by title, author, theme or era, and consult the Comparative Matrix to trace how ideas of fate, honor, reason and endurance evolve across the centuries."
  },

  /* Era filter chips on the landing page. `key` must match each work's eraKey. */
  eras: [
    { key: "all", label: "All Eras" },
    { key: "classical", label: "Classical" },
    { key: "medieval", label: "Medieval" },
    { key: "enlightenment", label: "18th Century" },
    { key: "modernist", label: "Modernist" }
  ],

  works: [
    /* ================================================================
       1. OEDIPUS REX
       ================================================================ */
    {
      id: "oedipus",
      art: "thebes",            // voxel scene drawn by art.js
      artAlt: "Voxel Thebes under a hazy plague sky: a marble temple, a smoking altar, a road where three paths meet, and the Sphinx crouched on a cliff.",
      title: "Oedipus Rex",
      altTitle: "Oedipus Tyrannus · Οἰδίπους Τύραννος",
      author: "Sophocles",
      era: "Classical Greek Tragedy",
      eraKey: "classical",
      date: "c. 429 BCE",
      genre: "Tragedy (verse drama)",
      accent: "#7a1f2b",
      emblem: "Δ",
      hook: "The king who solved the Sphinx’s riddle hunts a murderer — and discovers the answer is himself.",
      keywords: ["fate", "free will", "prophecy", "blindness", "sight", "knowledge", "tragedy", "greek", "thebes", "hubris", "irony"],

      context: {
        author:
          "Sophocles (c. 497/6–406/5 BCE) was one of the three great Athenian tragedians, alongside Aeschylus and Euripides. He reportedly wrote about 120 plays, of which only seven survive complete, and he won first prize at the City Dionysia more often than any rival. Sophocles was also a public man: he served as a general (strategos) alongside Pericles during the Samian War (441–440 BCE) and as a treasurer of the Delian League. Tradition credits him with adding a third actor to the stage and enlarging the chorus from twelve to fifteen.",
        historical:
          "Oedipus Rex was probably first staged around 429 BCE, shortly after the devastating Plague of Athens (430 BCE) that killed Pericles himself — so the play’s opening image of a city dying of plague would have struck its first audience with terrible immediacy. Tragedies were performed at the City Dionysia, a religious and civic festival honoring Dionysus, where playwrights competed with three tragedies and a satyr play; by tradition this play won only second prize. Its action observes a near-perfect unity of time and place: a single day before the royal palace at Thebes. A century later, Aristotle’s Poetics (c. 335 BCE) treated it as the model tragedy, praising how its reversal (peripeteia) coincides with recognition (anagnorisis). Though often grouped with Oedipus at Colonus and Antigone as the ‘Theban Plays,’ the three were written decades apart and never formed a trilogy.",
        facts: [
          ["Original title", "Oidipous Tyrannos (“Oedipus the Tyrant/King”)"],
          ["First performed", "c. 429 BCE, City Dionysia, Athens"],
          ["Setting", "Before the royal palace of Thebes"],
          ["Structure", "Prologue, parodos, four episodes with choral odes (stasima), exodos"],
          ["Major influence", "Aristotle’s Poetics; Seneca; Freud’s “Oedipus complex”"]
        ]
      },

      plot: [
        { heading: "Prologue — The Plague", text: "Thebes is dying: crops fail, herds sicken, women bear stillborn children. A priest of Zeus leads suppliants to King Oedipus, the clever stranger who once freed the city from the Sphinx. Creon, Jocasta’s brother, returns from the Oracle at Delphi: the plague will lift only when the murderer of the former king, Laius, is found and driven out. Oedipus vows to hunt the killer as if Laius were his own father." },
        { heading: "First Episode — The Prophet Accuses", text: "Oedipus pronounces a solemn curse on the unknown murderer and on anyone who shelters him. At Creon’s urging he summons the blind seer Tiresias, who at first refuses to speak. Goaded by Oedipus’s insults, Tiresias declares that Oedipus himself is the polluting murderer and hints that he lives in shame with his nearest kin. Oedipus furiously accuses Tiresias and Creon of plotting to seize the throne." },
        { heading: "Second Episode — Jocasta’s Reassurance", text: "Oedipus and Creon quarrel until Queen Jocasta intervenes. To prove prophecies worthless, she explains that an oracle once said Laius would die at his son’s hands — yet Laius was killed by robbers ‘at a place where three roads meet,’ and their infant son, his ankles pinned together, was abandoned on a mountainside. The detail of the crossroads chills Oedipus. He recalls his youth in Corinth, an oracle foretelling he would kill his father and marry his mother, his flight from Corinth, and a violent encounter at a crossroads where he killed an old man and his attendants. One hope remains: the sole survivor spoke of ‘robbers,’ plural. Oedipus sends for him." },
        { heading: "Third Episode — The Messenger from Corinth", text: "A messenger brings what seems good news: King Polybus of Corinth, Oedipus’s supposed father, has died naturally. Oedipus rejoices that the oracle has failed — but still fears marrying his mother, Merope. To ease his mind, the messenger reveals that Oedipus was not Polybus’s son at all: the messenger himself received the infant from a Theban shepherd on Mount Cithaeron and freed his pierced ankles. Jocasta understands everything, begs Oedipus to stop searching, and rushes into the palace." },
        { heading: "Fourth Episode — The Shepherd’s Confession", text: "The old shepherd — the same man who survived Laius’s murder — is brought in. Under threat of torture he admits that the baby came from Laius’s house and that Jocasta herself gave it to him to be killed; out of pity he passed it to the Corinthian instead. The truth stands complete: Oedipus killed his father and married his mother. Crying out that all has come true, he rushes into the palace." },
        { heading: "Exodos — The Blinding", text: "A second messenger reports that Jocasta has hanged herself, and that Oedipus, finding her body, tore the golden brooches from her robe and drove them into his eyes. Blind and bleeding, Oedipus emerges, lamenting his fate while insisting the hand that struck was his own. Creon, now ruler, grants him a final meeting with his daughters Antigone and Ismene. The Chorus closes with a warning: call no mortal happy until he has crossed life’s border free from pain." }
      ],

      characters: [
        { name: "Oedipus", role: "King of Thebes; protagonist. Brilliant, decisive and devoted to his city, but quick-tempered and over-confident in his own reasoning. Unknowingly the son of Laius and Jocasta." },
        { name: "Jocasta", role: "Queen of Thebes, widow of Laius, wife — and mother — of Oedipus. A skeptic of oracles who tries to calm Oedipus, and the first to grasp the truth." },
        { name: "Creon", role: "Jocasta’s brother. Brings the oracle from Delphi; falsely accused of treason. Measured and prudent, he becomes king at the play’s end." },
        { name: "Tiresias", role: "Blind prophet of Apollo. Physically blind but spiritually all-seeing, he is the play’s embodiment of divine knowledge and tragic irony." },
        { name: "The Messenger from Corinth", role: "An old shepherd-turned-messenger who, hoping for a reward, accidentally reveals Oedipus’s adoption." },
        { name: "The Shepherd (Herdsman of Laius)", role: "The only witness who can close the case: he saved the infant Oedipus and survived Laius’s killing." },
        { name: "The Chorus of Theban Elders", role: "Voice of the community. Reflects on piety, pride, and the instability of human fortune in its odes." },
        { name: "Antigone & Ismene", role: "Oedipus’s young daughters (and half-sisters), brought out in the final scene as emblems of his ruined line." }
      ],

      themes: [
        { name: "Fate and Free Will", text: "The prophecy is fulfilled before the play even begins, yet every step of the investigation is Oedipus’s own choice. Sophocles does not resolve the tension; he dramatizes how a free, determined mind can drive itself toward a destiny the gods already foresaw." },
        { name: "Sight, Blindness and Knowledge", text: "The sighted king is blind to the truth; the blind prophet sees it plainly. When Oedipus finally ‘sees,’ he puts out his eyes. Knowledge in this play is not liberation but catastrophe." },
        { name: "The Limits of Human Reason", text: "Oedipus’s intelligence — the gift that solved the Sphinx’s riddle — becomes the very instrument of his ruin. The play questions Athenian confidence in rational inquiry during the age of the Sophists." },
        { name: "Pollution and Responsibility", text: "Greek miasma (ritual pollution) means one person’s crime can poison an entire city. Oedipus accepts responsibility for acts he committed in ignorance, exposing the gap between moral intention and objective guilt." },
        { name: "The Ruler and the City", text: "Oedipus begins as the model civic leader who suffers with his people. His downfall raises questions about tyranny (tyrannos), pride and the fragility of political authority." }
      ],

      symbols: [
        { symbol: "Eyes and Sight", meaning: "Represent understanding. Oedipus’s self-blinding is both punishment and a grim recognition that physical sight never gave him true insight." },
        { symbol: "The Crossroads", meaning: "The ‘place where three roads meet’ marks the moment where Oedipus’s choices and fate converge — a literal and moral intersection." },
        { symbol: "Oedipus’s Feet", meaning: "His name (Oidipous) means ‘swollen foot,’ recalling his pinned ankles — the bodily evidence of his origin. It also puns on oida, ‘I know.’" },
        { symbol: "The Plague", meaning: "The outward sign of hidden pollution; the city’s sickness mirrors the corruption at the heart of its royal house." },
        { symbol: "The Sphinx’s Riddle", meaning: "Its answer — ‘man’ — anticipates Oedipus’s journey: the solver of human nature does not know his own." },
        { symbol: "Jocasta’s Golden Brooches", meaning: "Ornaments of marriage turned into weapons, they fuse the incestuous union with its punishment." }
      ],

      quotes: [
        { text: "Alas, how dreadful to have wisdom where it profits not the wise!", speaker: "Tiresias", analysis: "The prophet’s first words establish the play’s paradox: knowledge can be a curse. This line anticipates Oedipus’s own discovery." },
        { text: "I say that thou art the slayer of the man whose slayer thou seekest.", speaker: "Tiresias to Oedipus", analysis: "The entire plot stated outright in the first episode. The tragic irony is that the audience knows it is true while Oedipus dismisses it as conspiracy." },
        { text: "Why should mortal man fear, for whom the decrees of Fortune are supreme, and who hath clear foresight of nothing? ’Tis best to live at random, as one may.", speaker: "Jocasta", analysis: "Jocasta’s philosophy of chance seems comforting but is a form of impiety — and moments later the oracles she mocked are proven exact." },
        { text: "Oh, oh! All brought to pass — all true! Thou light, may I now look my last on thee.", speaker: "Oedipus", analysis: "The moment of anagnorisis (recognition). ‘Light’ is both daylight and understanding; his wish to see no more foreshadows his self-blinding." },
        { text: "Apollo, friends, Apollo was he that brought these my woes to pass… but the hand that struck the eyes was none save mine.", speaker: "Oedipus", analysis: "The clearest statement of the fate/free-will tension: the god authored the suffering, but Oedipus claims the final act as his own choice." },
        { text: "We must call no one happy who is of mortal race, until he hath crossed life’s border, free from pain.", speaker: "Chorus (final lines)", analysis: "A classic Greek maxim (associated with Solon): human fortune is so unstable that happiness can only be judged after death." }
      ],
      quoteSource: "Translations: R. C. Jebb (1887), public domain.",

      game: {
        // RIDDLE GAME: 5 questions. `answer` = 0-based index of the right option.
        // A wrong pick shows `hint` (spoken by Tiresias); a right pick shows `explain`.
        type: "riddle",
        title: "The Riddle of the Sphinx",
        intro: "The Sphinx guards the road to Thebes. Answer her five riddles of fate and irony. Choose wrongly and the blind prophet Tiresias will whisper a hint. Answer all five to claim the title Savior of Thebes.",
        badge: { name: "Savior of Thebes", text: "Like Oedipus, you have answered the Sphinx — may you see more clearly than he did." },
        questions: [
          {
            q: "“What walks on four legs in the morning, two legs at noon, and three legs in the evening?”",
            options: ["A lion", "A man", "The sun", "A tortoise"],
            answer: 1,
            hint: "Think not of beasts, but of a life’s three ages — the infant crawling, the adult standing, the old man leaning on his staff.",
            explain: "Man: crawling as a baby, walking upright as an adult, using a cane in old age. Ironically, Oedipus will end the play blind, leaning on others — the ‘three-legged’ man of his own riddle."
          },
          {
            q: "Oedipus solemnly curses the unknown murderer of Laius, demanding he be exiled and shunned. Why is this dramatically ironic?",
            options: ["Laius is still alive", "Creon is the murderer", "Oedipus is unknowingly cursing himself", "The curse is spoken in a foreign tongue"],
            answer: 2,
            hint: "The seeker and the sought are one. Whose fate does his own mouth seal?",
            explain: "Dramatic irony: the audience knows Oedipus is the killer, so every word of the curse falls on his own head — and he will enforce it on himself."
          },
          {
            q: "Where was King Laius killed — the detail that first makes Oedipus afraid?",
            options: ["On the steps of Apollo’s temple", "At a place where three roads meet", "On the shore near Corinth", "In the Sphinx’s cave"],
            answer: 1,
            hint: "Where paths divide, so did a father and son. Recall the road from Delphi…",
            explain: "Jocasta mentions the crossroads in Phocis where the roads from Delphi and Daulia meet. Oedipus remembers killing an old man exactly there."
          },
          {
            q: "Who arrives with ‘good news’ that unintentionally reveals Oedipus was adopted?",
            options: ["Tiresias", "A priest of Zeus", "The Messenger from Corinth", "Creon"],
            answer: 2,
            hint: "He comes from the city Oedipus fled, bearing word of a king’s death — and hoping for a reward.",
            explain: "The Corinthian Messenger announces Polybus’s death, then — trying to comfort Oedipus — reveals he himself carried the infant to Corinth. Aristotle cited this as a perfect reversal: news meant to cheer brings ruin."
          },
          {
            q: "Tiresias is blind yet knows the truth; Oedipus can see yet is ignorant. How does Oedipus complete this pattern of irony at the end?",
            options: ["He becomes a prophet", "He blinds himself with Jocasta’s brooches", "He banishes Tiresias", "He solves a second riddle"],
            answer: 1,
            hint: "When the eyes of the mind open, he closes the eyes of the body — with gold that once adorned a queen.",
            explain: "Upon recognizing the truth, Oedipus gouges out his eyes with Jocasta’s golden brooches. Sight and insight have traded places."
          }
        ]
      }
    },

    /* ================================================================
       2. SIR GAWAIN AND THE GREEN KNIGHT
       ================================================================ */
    {
      id: "gawain",
      art: "camelot",            // voxel scene drawn by art.js
      artAlt: "Voxel winter scene: snowy Camelot castle, a frosted pine forest, the green knight with his axe beside a grassy mound with a dark opening, and Gawain in red.",
      title: "Sir Gawain and the Green Knight",
      altTitle: "Middle English alliterative romance",
      author: "The Pearl Poet (Anonymous)",
      era: "Medieval Romance",
      eraKey: "medieval",
      date: "late 14th century (c. 1375–1400)",
      genre: "Arthurian chivalric romance (alliterative verse)",
      accent: "#2f5d3a",
      emblem: "☆",
      hook: "A giant green stranger offers Camelot a deadly Christmas game — and Arthur’s most courteous knight must keep his word.",
      keywords: ["chivalry", "honor", "honesty", "courtesy", "temptation", "arthur", "camelot", "pentangle", "girdle", "romance", "medieval", "middle english"],

      context: {
        author:
          "The poem’s author is unknown. Scholars call him the ‘Pearl Poet’ or ‘Gawain Poet’ because the only manuscript also contains three other poems — Pearl, Cleanness (Purity) and Patience — almost certainly by the same hand. He was a contemporary of Geoffrey Chaucer but wrote in the dialect of the North West Midlands (around Cheshire, Staffordshire and Lancashire), not the London English of Chaucer. His work shows deep learning in theology, courtly etiquette, hunting, armor and architecture, suggesting a cleric or educated member of a noble household.",
        historical:
          "The poem survives in a single manuscript, British Library MS Cotton Nero A.x, which narrowly escaped the Cotton Library fire of 1731 and was not published until 1839. It belongs to the ‘Alliterative Revival,’ a 14th-century flowering of verse built on Old English alliterative rhythm rather than French rhyme. Each of its 101 stanzas ends with a ‘bob and wheel’ — a two-syllable line followed by four short rhyming lines. Written in the shadow of the Black Death (1348–50), the Peasants’ Revolt (1381) and the Hundred Years’ War, the poem both celebrates and gently interrogates the ideals of chivalry: martial courage, Christian piety and courtly love. The motto added at its end, ‘Hony soyt qui mal pence,’ is that of the Order of the Garter (founded c. 1348).",
        facts: [
          ["Manuscript", "British Library MS Cotton Nero A.x"],
          ["Length", "2,530 lines in four ‘fitts’ (parts)"],
          ["Verse form", "Alliterative long lines + ‘bob and wheel’"],
          ["Setting", "Camelot; the wilderness of North Wales and the Wirral; Castle Hautdesert; the Green Chapel"],
          ["Time span", "One year and a day: New Year to New Year"]
        ]
      },

      plot: [
        { heading: "Fitt 1 — The Beheading Game", text: "During the New Year feast at Camelot, King Arthur refuses to eat until he witnesses a marvel. An enormous knight, green from hair to horse, rides into the hall carrying a holly bough and a huge axe. He proposes a ‘Christmas game’: any knight may strike him one blow with the axe, if he agrees to receive a return blow in a year and a day. The court falls silent; stung, Arthur takes the axe himself — until Gawain, calling himself the weakest of the knights, humbly asks to take the challenge. Gawain beheads the stranger, who calmly picks up his own head; it opens its eyes and orders Gawain to seek the Green Chapel next New Year’s morning." },
        { heading: "Fitt 2 — The Journey", text: "The seasons turn in one of the most celebrated passages in English poetry. On All Hallows’ Day, Gawain arms himself, bearing a shield painted with the gold pentangle outside and the image of the Virgin Mary inside. He rides his horse Gringolet through North Wales and the wilderness of the Wirral, fighting wolves, wild men and giants, and suffering bitter winter. On Christmas Eve he prays to Mary, and a splendid castle appears. Its lord welcomes him warmly, tells him the Green Chapel lies close by, and proposes a game: for three days the lord will hunt while Gawain rests, and each evening they will exchange whatever they have won." },
        { heading: "Fitt 3 — The Temptations", text: "The poem interlaces three hunts with three bedroom scenes. While the lord chases deer, the lady of the castle visits Gawain’s bed and tries to seduce him; he deflects her with courtesy and accepts one kiss, which he dutifully gives the lord in exchange for venison. The second day brings a fierce boar hunt and two kisses. On the third day, as the lord pursues a wily fox, the lady offers a rich ring, which Gawain refuses, and then a green silk girdle that she claims will protect its wearer from death. Fearing for his life, Gawain accepts and promises to hide it. That evening he gives the lord three kisses — but not the girdle — and receives a fox’s pelt." },
        { heading: "Fitt 4 — The Green Chapel", text: "On New Year’s Day a guide urges Gawain to flee secretly, promising silence; Gawain refuses. The Green Chapel proves to be a hollow, grassy mound. The Green Knight swings: Gawain flinches and is mocked. The second blow is a feint. The third merely nicks his neck. The Knight reveals he is Sir Bertilak de Hautdesert, the castle’s lord: the three blows matched the three days, and the nick punished the hidden girdle. The scheme was devised by the enchantress Morgan le Fay to test Arthur’s court and frighten Guinevere. Bertilak praises Gawain as nearly flawless, but Gawain, ashamed, curses his cowardice and covetousness. He returns to Camelot wearing the girdle as a badge of his fault; the court laughs and adopts green sashes in his honor." }
      ],

      characters: [
        { name: "Sir Gawain", role: "Arthur’s nephew and the model of courtesy. His pentangle signifies spiritual perfection; the poem tests whether any human can live up to it." },
        { name: "The Green Knight / Sir Bertilak de Hautdesert", role: "A shape-shifting challenger and genial host. Part wild nature-spirit, part moral examiner, he judges Gawain with surprising mercy." },
        { name: "Lady Bertilak", role: "The lord’s beautiful wife and Gawain’s tempter. She turns the rules of courtly love against him, making courtesy and chastity collide." },
        { name: "King Arthur", role: "Youthful, restless ruler of Camelot. His court’s hesitation in Fitt 1 questions the reality of its famed renown." },
        { name: "Queen Guinevere", role: "Arthur’s queen, whom Morgan le Fay hoped to frighten to death with the beheading spectacle." },
        { name: "Morgan le Fay", role: "Arthur’s half-sister and enchantress, disguised as an ancient lady in Bertilak’s castle; the hidden author of the test." },
        { name: "The Guide", role: "Bertilak’s servant who tempts Gawain to flee — a final test of his courage and word." },
        { name: "Gringolet", role: "Gawain’s faithful horse and companion through the winter wilderness." }
      ],

      themes: [
        { name: "The Ideal and Limits of Chivalry", text: "Gawain embodies the knightly code — bravery, generosity, piety, chastity and courtesy — but the poem shows these virtues can conflict. Perfection is impossible; what matters is how one responds to failure." },
        { name: "Truth (trawþe) and Keeping One’s Word", text: "The Middle English trawþe means fidelity, integrity and truth-telling together. Gawain keeps the beheading bargain but breaks the exchange-of-winnings agreement — a small lie that becomes the poem’s moral center." },
        { name: "Love of Life and Human Weakness", text: "Gawain’s flaw is not lust or greed but a deeply human desire to survive. Bertilak forgives him ‘because you loved your life,’ distinguishing understandable weakness from wickedness." },
        { name: "Nature versus Civilization", text: "The Green Knight, with his holly bough and wild greenness, brings untamed nature into the polished court. The seasonal cycle and the hunts set human artifice against natural forces." },
        { name: "Shame, Confession and Grace", text: "Gawain’s confessions — to the priest, to Bertilak, to Camelot — trace a Christian pattern of sin, penance and humility. The court’s laughter suggests a gentler, communal grace." },
        { name: "Games and Testing", text: "The poem is structured by games (the beheading game, the exchange of winnings) whose rules expose true character. Play becomes a serious moral examination." }
      ],

      symbols: [
        { symbol: "The Pentangle", meaning: "An ‘endless knot’ of five points representing Gawain’s perfection: his five senses, five fingers, faith in Christ’s five wounds, the five joys of Mary, and five virtues (generosity, fellowship, purity, courtesy and pity). One broken line breaks the whole." },
        { symbol: "The Green Girdle", meaning: "Begins as a token of self-preservation and concealment; ends as a public badge of humility. Its meaning shifts from shame to honor when Camelot adopts it." },
        { symbol: "The Color Green", meaning: "Ambiguous: fertility, renewal and life (the holly bough), but also the supernatural, decay and the Devil in medieval imagery." },
        { symbol: "The Three Hunts", meaning: "The timid deer, the fierce boar and the cunning fox parallel Gawain’s three temptations — and the fox’s slipperiness mirrors his evasion with the girdle." },
        { symbol: "The Axe and the Beheading", meaning: "Emblem of death and justice; the return blow is a ritual of accountability from which no knight is exempt." },
        { symbol: "The Green Chapel", meaning: "Not a church but a hollow, barrow-like mound — a pagan, liminal place where Christian chivalry meets older, natural forces." }
      ],

      quotes: [
        { text: "Siþen þe sege and þe assaut watz sesed at Troye", gloss: "Since the siege and the assault were ended at Troy", speaker: "Opening line", analysis: "The poem begins with the fall of Troy and Britain’s legendary Trojan founding, framing Camelot within a history of treachery and ruin. The final lines echo it, creating a circular structure." },
        { text: "Forþy hit acordez to þis knyȝt and to his cler armez, / For ay faythful in fyue and sere fyue syþez", gloss: "Therefore it suits this knight and his bright arms, ever faithful in five ways, and five times each", speaker: "Narrator, on the pentangle (Fitt 2)", analysis: "The poet pauses the action for an extended explanation of the pentangle, setting an impossibly high standard that the plot will then test." },
        { text: "Bot for ȝe lufed your lyf; þe lasse I yow blame", gloss: "But because you loved your life, I blame you the less", speaker: "The Green Knight (Fitt 4)", analysis: "The poem’s moral verdict: Gawain’s fault came from a natural love of life, not malice. Bertilak judges more mercifully than Gawain judges himself." },
        { text: "Corsed worth cowarddyse and couetyse boþe!", gloss: "Cursed be cowardice and covetousness both!", speaker: "Gawain (Fitt 4)", analysis: "Gawain’s furious self-condemnation reveals both his integrity and his perfectionism; he cannot accept the leniency others offer." },
        { text: "Þis is þe bende of þis blame I bere in my nek", gloss: "This is the band of this blame I bear on my neck", speaker: "Gawain at Camelot (Fitt 4)", analysis: "Gawain transforms the girdle from a secret charm into a public confession — a scar made visible." },
        { text: "Hony soyt qui mal pence", gloss: "Shame be to him who thinks evil of it", speaker: "Motto at the end of the manuscript", analysis: "The motto of the Order of the Garter, likely added by a scribe. It links the poem’s green baldric to real chivalric orders and invites readers not to judge Gawain harshly." }
      ],
      quoteSource: "Middle English text from MS Cotton Nero A.x; modern glosses by the archive editors.",

      game: {
        // BRANCHING GAME: the score starts at startScore and each choice adds `delta`
        // (kept between 0 and 100). A choice goes to stage `next`, or ends the game if `ending: true`.
        // The ending is the first entry in `endings` whose `min` the final score reaches.
        type: "branching",
        title: "The Chivalry Trial",
        intro: "Step into Gawain’s armor. Over four stages you will face the tests of the poem — the beheading challenge, the lady’s advances, the green girdle and the Green Chapel. Every choice shifts your Chivalry Score, measuring honesty, bravery and courtesy. The perfect pentangle is a high standard. Can you meet it?",
        startScore: 40,
        start: "s1",
        stages: {
          s1: {
            label: "Stage 1 of 4 · Camelot, New Year’s Day",
            title: "The Beheading Game",
            text: "A towering green knight rides into Arthur’s hall and mocks the silent court: who will strike him once with his axe, and receive a blow in return a year and a day from now? King Arthur, red with shame, grips the axe himself.",
            choices: [
              { text: "Rise, bow to the queen, and humbly ask Arthur’s leave to take the challenge in his place.", delta: 15, virtue: "Bravery & Courtesy", feedback: "Exactly Gawain’s course. He calls himself ‘the weakest’ of the knights, sparing his king while honoring the court’s etiquette.", next: "s2" },
              { text: "Let King Arthur take the blow — it is his court and his honor at stake.", delta: -10, virtue: "Bravery", feedback: "A knight’s duty is to shield his lord. Leaving the king exposed would shame the Round Table.", next: "s2" },
              { text: "Laugh the stranger off as a madman and keep eating.", delta: -20, virtue: "Courtesy", feedback: "Mockery is no answer to a formal challenge. The Green Knight’s taunt — that Camelot’s fame is hollow — would stand unanswered.", next: "s2" }
            ]
          },
          s2: {
            label: "Stage 2 of 4 · Castle Hautdesert, the first morning",
            title: "The Lady in the Chamber",
            text: "Your host has gone hunting; you have agreed to exchange whatever you win today for whatever he catches. The lady of the castle slips into your chamber, sits on your bed, and declares that you are free to do with her as you please.",
            choices: [
              { text: "Answer with gentle wit, protect her honor and your host’s, accept only a courteous kiss — and give that kiss to your host tonight.", delta: 15, virtue: "Courtesy & Honesty", feedback: "This is the poem’s delicate balance: Gawain refuses without insult and faithfully hands over his ‘winnings’ that evening.", next: "s3" },
              { text: "Pretend to be asleep, then coldly order her out of the room.", delta: -5, virtue: "Courtesy", feedback: "Your chastity is intact, but rudeness to a lady is itself a breach of chivalry. Gawain’s famed courtesy forbids it.", next: "s3" },
              { text: "Yield to her advances — the host will never know.", delta: -30, virtue: "Honesty", feedback: "You have betrayed your host’s hospitality and the purity symbolized by your pentangle.", next: "s3" }
            ]
          },
          s3: {
            label: "Stage 3 of 4 · The third morning",
            title: "The Green Girdle",
            text: "Tomorrow you face the axe. The lady presses a green silk girdle into your hands: whoever wears it, she says, cannot be slain. She begs you to hide it from her husband. Tonight you must exchange your winnings with him.",
            choices: [
              { text: "Refuse the girdle. Trust in God and your own courage.", delta: 20, virtue: "Bravery & Faith", feedback: "A truly ‘pentangle-perfect’ choice — stricter than Gawain himself managed.", next: "s4_true" },
              { text: "Accept it, but honor your bargain: hand the girdle to your host with the kisses tonight.", delta: 15, virtue: "Honesty", feedback: "Your love of life is human, but you keep your word in full. Your trawþe (truth) is unbroken.", next: "s4_true" },
              { text: "Accept it and hide it. Give your host only the three kisses.", delta: -20, virtue: "Honesty", feedback: "This is what Gawain does in the poem. It seems a small concealment, but it breaks the exchange-of-winnings promise.", next: "s4_flawed" }
            ]
          },
          s4_true: {
            label: "Stage 4 of 4 · The Green Chapel, New Year’s Day",
            title: "The Return Blow",
            text: "You kneel at the grassy mound called the Green Chapel. The Green Knight raises his freshly sharpened axe high above your bare neck. It begins to fall…",
            choices: [
              { text: "Hold perfectly still and keep your eyes open.", delta: 15, virtue: "Bravery", feedback: "The axe stops short. ‘Now I know you are true,’ says the Knight. You have kept every promise.", ending: true },
              { text: "Flinch as the blade descends.", delta: -10, virtue: "Bravery", feedback: "‘You cannot be Gawain,’ mocks the Knight, ‘who was so brave.’ Gawain flinched exactly this way in the poem.", ending: true }
            ]
          },
          s4_flawed: {
            label: "Stage 4 of 4 · The Green Chapel, New Year’s Day",
            title: "The Nick and the Reckoning",
            text: "The Green Knight’s third blow only nicks your neck. Then he reveals himself as your host, Bertilak: he knows of the girdle; his own wife wove it. ‘You lacked a little loyalty,’ he says.",
            choices: [
              { text: "Confess your fault openly and vow to wear the girdle forever as a sign of your shame.", delta: 10, virtue: "Honesty", feedback: "Gawain’s path. Bertilak declares him ‘as clean as if never sinned’ — and Camelot later honors the girdle.", ending: true },
              { text: "Blame the lady: great men from Adam to Solomon were brought low by women’s wiles.", delta: -10, virtue: "Courtesy", feedback: "Gawain briefly says just this in the poem — a famous antifeminist outburst many readers see as the hero at his least gracious.", ending: true },
              { text: "Deny everything and demand to leave.", delta: -25, virtue: "Honesty", feedback: "A lie upon a lie. The pentangle’s endless knot is now thoroughly broken.", ending: true }
            ]
          }
        },
        endings: [
          { min: 90, title: "The Pentangle Unbroken", text: "Flawless in honesty, bravery and courtesy — more perfect even than the poem’s Gawain. The poet would say such perfection is rare indeed among mortals." },
          { min: 55, title: "Knight of the Green Girdle", text: "You stumbled, as Gawain did, but you met your fault with honesty. Like Camelot, we honor a knight who wears his failure openly." },
          { min: 30, title: "Errant Knight", text: "Brave at moments, but your courtesy or honesty faltered when tested. The Green Knight sends you home with a lesson — and a scar." },
          { min: 0, title: "Disgrace of the Round Table", text: "Your conduct confirms the Green Knight’s taunt that Camelot’s renown is empty. Return to the text and study the pentangle’s five fives." }
        ]
      }
    },

    /* ================================================================
       3. GULLIVER'S TRAVELS
       ================================================================ */
    {
      id: "gulliver",
      art: "lilliput",            // voxel scene drawn by art.js
      artAlt: "Voxel Lilliput shore: a giant man lies tied down with ropes on the beach among tiny houses and people, while small ships of the Blefuscu fleet sail the channel.",
      title: "Gulliver’s Travels",
      altTitle: "Travels into Several Remote Nations of the World",
      author: "Jonathan Swift",
      era: "18th-Century Satire",
      eraKey: "enlightenment",
      date: "1726",
      genre: "Prose satire / parody of the travel narrative",
      accent: "#1f3a63",
      emblem: "⚓︎",
      hook: "A shipwrecked surgeon wakes up tied down by six-inch politicians — and Swift holds up a mirror to all of humanity.",
      keywords: ["satire", "politics", "reason", "lilliput", "brobdingnag", "houyhnhnm", "yahoo", "swift", "enlightenment", "perspective", "religion", "pride"],

      context: {
        author:
          "Jonathan Swift (1667–1745) was born in Dublin to English parents and educated at Trinity College Dublin. As secretary to the statesman Sir William Temple, he gained a close view of politics and patronage. Ordained in the Church of Ireland, he became a leading Tory pamphleteer under Robert Harley’s ministry (1710–14) before being appointed Dean of St Patrick’s Cathedral, Dublin, in 1713. With Alexander Pope, John Gay and John Arbuthnot he formed the Scriblerus Club, which mocked false learning. His other satires include A Tale of a Tub (1704), The Drapier’s Letters (1724) and A Modest Proposal (1729). His self-written epitaph speaks of the ‘savage indignation’ (saeva indignatio) that tore his heart.",
        historical:
          "Published anonymously in October 1726 by Benjamin Motte as a supposedly genuine memoir by ‘Lemuel Gulliver,’ the book parodied the booming genre of travel writing — from William Dampier’s voyages to Defoe’s Robinson Crusoe (1719). It appeared under the Whig ministry of Sir Robert Walpole, when Swift’s Tory allies had fallen from power, and it lampoons court corruption, party faction, religious schism and the Anglo-French wars. It also targets Enlightenment confidence in pure reason and experimental science, satirizing projects like those of the Royal Society. The book was an instant bestseller; as Swift’s friend John Gay wrote, it was ‘universally read, from the cabinet council to the nursery.’",
        facts: [
          ["Published", "28 October 1726 (London, Benjamin Motte); revised edition 1735"],
          ["Narrator", "Lemuel Gulliver, ship’s surgeon and later captain"],
          ["Structure", "Four voyages (Parts I–IV)"],
          ["Mode", "Menippean satire; first-person ‘unreliable’ narration"],
          ["Major targets", "Party politics, religious conflict, war, pride, abstract science, human nature"]
        ]
      },

      plot: [
        { heading: "Part I — A Voyage to Lilliput", text: "Shipwrecked in 1699, Gulliver wakes to find himself bound by thousands of people less than six inches tall. The ‘Man-Mountain’ is inventoried, fed and gradually trusted by the Emperor. He learns that Lilliputian ministers win office by rope-dancing, that the nation is split between High-Heels and Low-Heels, and that it is at war with neighboring Blefuscu over which end of an egg to break. Gulliver wades across the channel and tows away Blefuscu’s fleet, but refuses to help the Emperor enslave Blefuscu entirely. He later extinguishes a palace fire by urinating on it, offending the Empress. Enemies at court draw up articles of impeachment; his ‘friend’ Reldresal mercifully proposes that he merely be blinded. Gulliver escapes to Blefuscu, finds a boat and sails home." },
        { heading: "Part II — A Voyage to Brobdingnag", text: "Now Gulliver is the tiny one, among giants some sixty feet tall. A farmer exhibits him for money, tended by the farmer’s daughter Glumdalclitch, until the Queen buys him. In long conversations, the wise King questions Gulliver about England’s politics, law and wars, and concludes that its people are ‘little odious vermin.’ When Gulliver proudly offers the secret of gunpowder, the King is horrified. An eagle eventually carries off Gulliver’s traveling box and drops it in the sea, where he is rescued." },
        { heading: "Part III — Laputa, Balnibarbi, Luggnagg, Glubbdubdrib and Japan", text: "Gulliver visits Laputa, a flying island of absent-minded mathematicians and musicians who must be struck by ‘flappers’ to pay attention, and who tyrannize the land below. At the Grand Academy of Lagado, ‘projectors’ try to extract sunbeams from cucumbers. On Glubbdubdrib he summons the ghosts of history, discovering that great men were often villains. In Luggnagg he meets the Struldbruggs, immortals cursed to grow ever older and more wretched. He returns home via Japan." },
        { heading: "Part IV — A Voyage to the Country of the Houyhnhnms", text: "Marooned by mutineers, Gulliver finds a land ruled by rational, virtuous horses, the Houyhnhnms, who keep filthy, greedy human-like creatures called Yahoos. Explaining European war, law, money and medicine to his Houyhnhnm master, Gulliver comes to despise humankind. The Houyhnhnm assembly expels him as a dangerous Yahoo. Rescued by the kindly Portuguese captain Don Pedro de Mendez, he returns to England so revolted by his own family that he prefers the company of horses in his stable." }
      ],

      characters: [
        { name: "Lemuel Gulliver", role: "Narrator and ship’s surgeon. Gullible, literal-minded and patriotic at first; by the end, misanthropic. Swift uses him as a shifting lens rather than a reliable spokesman." },
        { name: "The Emperor of Lilliput (Golbasto Momarem Evlame Gurdilo Shefin Mully Ully Gue)", role: "Pompous, ambitious ruler of a tiny empire; satirizes the vanity of absolute monarchs and is often linked to George I." },
        { name: "Flimnap", role: "Lilliput’s Lord High Treasurer and best rope-dancer; widely read as a caricature of Prime Minister Robert Walpole." },
        { name: "Skyresh Bolgolam", role: "Lilliput’s High Admiral and Gulliver’s bitter enemy, who pushes for his execution." },
        { name: "Reldresal", role: "Principal Secretary of Private Affairs; Gulliver’s ‘friend,’ whose ‘lenient’ proposal is to blind him." },
        { name: "Glumdalclitch", role: "The farmer’s young daughter in Brobdingnag who lovingly cares for Gulliver like a doll." },
        { name: "The King of Brobdingnag", role: "A practical, humane philosopher-king who delivers Swift’s harshest judgment on European civilization." },
        { name: "The Houyhnhnm Master", role: "A rational horse who questions Gulliver about humanity; represents an ideal of pure reason that is admirable yet inhuman." },
        { name: "The Yahoos", role: "Brutish humanoids embodying humanity’s worst appetites — and Gulliver’s horrifying mirror." },
        { name: "Don Pedro de Mendez", role: "The generous Portuguese captain who rescues Gulliver — proof of human goodness that Gulliver cannot accept." }
      ],

      themes: [
        { name: "Perspective and Relativity", text: "By shrinking and enlarging Gulliver, Swift shows that judgments of greatness, beauty and importance depend on point of view. The Lilliputians’ grand politics look absurd; Gulliver’s body looks grotesque to the Brobdingnagians." },
        { name: "Political Satire", text: "Lilliput’s High-Heels (Tramecksan) and Low-Heels (Slamecksan) parody the Tories and Whigs; rope-dancing for office mocks the arbitrary rewards of court favor; impeachment echoes the treatment of Swift’s Tory friends Bolingbroke and Oxford." },
        { name: "Religious Faction and War", text: "The Big-Endian/Little-Endian conflict reduces the bloody Catholic-Protestant wars to a quarrel over eggs, showing how trivial doctrinal differences become pretexts for slaughter." },
        { name: "Pride and Human Corruption", text: "Each voyage strips away human pretensions. Gulliver’s boasting about England to the Brobdingnagian King unintentionally reveals Europe’s violence and greed." },
        { name: "The Limits of Reason and Science", text: "Laputa and the Academy of Lagado mock theory divorced from practical use. Yet the purely rational Houyhnhnms also seem cold, raising the question of whether reason alone can define humanity." },
        { name: "Misanthropy and the Unreliable Narrator", text: "Critics debate whether Gulliver’s final contempt for humankind is Swift’s message (the ‘hard’ reading) or itself a target of satire (the ‘soft’ reading). Gulliver may be most absurd when he is most certain." }
      ],

      symbols: [
        { symbol: "Size and Scale", meaning: "Physical size becomes moral measurement: small people with petty ambitions, giants with broad wisdom." },
        { symbol: "The Eggs (Big-Endians vs. Little-Endians)", meaning: "Religious schism, especially Catholic vs. Protestant; the decree to break eggs at ‘the convenient end’ shows the scripture both sides claim is ambiguous." },
        { symbol: "High Heels and Low Heels", meaning: "The Tory and Whig parties; the Prince wearing one high and one low heel mocks the heir’s hedging between factions." },
        { symbol: "Rope-Dancing", meaning: "The precarious, demeaning tricks politicians perform to win and keep royal favor." },
        { symbol: "Laputa, the Flying Island", meaning: "Detached intellectualism and colonial tyranny; its power to block sun and rain from the land below evokes England’s domination of Ireland." },
        { symbol: "Houyhnhnms and Yahoos", meaning: "Two halves of human nature — reason and appetite — split into separate species. Humanity is neither, which is Gulliver’s tragedy." }
      ],

      quotes: [
        { text: "Undoubtedly philosophers are in the right when they tell us that nothing is great or little otherwise than by comparison.", speaker: "Gulliver, Part II, ch. 1", analysis: "The thesis of the book’s size reversals: value and importance are relative, and human pride depends on an arbitrary frame." },
        { text: "That all true believers break their eggs at the convenient end.", speaker: "The Blundecral (Lilliputian scripture), Part I, ch. 4", analysis: "The sacred text is vague enough to justify either side — Swift’s point about wars fought over interpretations of scripture." },
        { text: "I cannot but conclude the bulk of your natives to be the most pernicious race of little odious vermin that nature ever suffered to crawl upon the surface of the earth.", speaker: "The King of Brobdingnag, Part II, ch. 6", analysis: "Gulliver’s own patriotic boasts lead the King to this devastating verdict. Satire works by letting the fool condemn himself." },
        { text: "Whoever could make two ears of corn, or two blades of grass, to grow upon a spot of ground where only one grew before, would deserve better of mankind… than the whole race of politicians put together.", speaker: "The King of Brobdingnag, Part II, ch. 7", analysis: "Practical improvement over political theory — a value Swift contrasts with the useless projects of Laputa." },
        { text: "He had been eight years upon a project for extracting sunbeams out of cucumbers.", speaker: "Gulliver at the Academy of Lagado, Part III, ch. 5", analysis: "A comic emblem of pseudo-science and wasted funding, parodying the experiments of the Royal Society." },
        { text: "The chief end I propose to myself in all my labours is to vex the world rather than divert it.", speaker: "Swift, letter to Alexander Pope (1725)", analysis: "Swift’s own statement of purpose: satire is meant to provoke and reform, not merely entertain." }
      ],
      quoteSource: "Text of the 1735 edition, public domain.",

      game: {
        // DIPLOMACY GAME: each choice changes `favor` and `integrity` (kept 0–100).
        // Final Favor >= freedomThreshold means freedom; final Integrity >= 50 means honor:
        //   freedom + honor = freedom · freedom only = freedomCompromised
        //   honor only = escape · neither = impeached
        type: "diplomacy",
        title: "Diplomat in Lilliput",
        intro: "You wake on the shore of Lilliput, pinned by a thousand tiny ropes. Over four rounds the Lilliputians will inspect the items washed ashore with you and Emperor Golbasto will test your loyalty. Win Imperial Favor to earn your freedom — but watch your Integrity. In Swift’s satire, doing right and pleasing princes are rarely the same thing.",
        startFavor: 30,
        startIntegrity: 50,
        freedomThreshold: 65,
        rounds: [
          {
            item: "⌚ The Watch",
            inventory: "“Out of the right fob hung a great silver chain, with a wonderful kind of engine at the bottom… which made an incessant noise, like that of a water-mill: and we conjecture it is either some unknown animal, or the god that he worships.”",
            prompt: "The Emperor’s searchers hold up your pocket watch, trembling. Emperor Golbasto demands: “What is this engine, Man-Mountain?”",
            choices: [
              { text: "Explain it is a device for measuring time, and offer to show its workings to the court’s scholars.", favor: 20, integrity: 10, response: "The Emperor commands two porters to carry it on a pole. His scholars argue over it for a week. You are thought useful." },
              { text: "Solemnly declare it is your oracle — you consult it before every action.", favor: 10, integrity: -10, response: "In Swift’s text Gulliver says almost exactly this. The court is impressed by such piety, though you have stretched the truth." },
              { text: "Snatch it back and refuse to hand it over.", favor: -20, integrity: 0, response: "Thousands of tiny arrows prick your hands. The Emperor notes in his council that the Man-Mountain is ‘ungovernable.’" }
            ]
          },
          {
            item: "🔫 The Pistols & Scimitar",
            inventory: "“A hollow pillar of iron, about the length of a man, fastened to a strong piece of timber… and a sword of the length of five men.”",
            prompt: "The Emperor orders you to surrender your weapons. His soldiers are already terrified of your scimitar flashing in the sun.",
            choices: [
              { text: "Surrender everything, but first fire a pistol into the air (without shot) so the court understands its power.", favor: 15, integrity: 10, response: "Hundreds fall down as if struck dead; the Emperor stands his ground. Gulliver did exactly this in Part I, ch. 2 — candid and respectful." },
              { text: "Hand over the weapons, but secretly keep your spectacles and pocket telescope.", favor: 10, integrity: -5, response: "Like Gulliver, you hide a few ‘private conveniences.’ No one finds out — this time." },
              { text: "Brandish the scimitar to remind them who is truly powerful.", favor: -25, integrity: -10, response: "The court’s Admiral, Skyresh Bolgolam, now calls you a mortal threat to the realm." }
            ]
          },
          {
            item: "🥚 A Boiled Egg (from your ship’s stores)",
            inventory: "“All true believers break their eggs at the convenient end.” — the Blundecral",
            prompt: "At a state dinner, the whole court watches as you pick up an egg. In Lilliput, breaking it at the big end is heresy; 11,000 people have died rather than submit to the Little-End law. Golbasto asks: “At which end do you break your eggs?”",
            choices: [
              { text: "Quote the scripture: ‘All true believers break their eggs at the convenient end’ — and leave the convenience to each person’s conscience.", favor: 15, integrity: 15, response: "Reldresal smiles at your tact. Swift would approve: the scripture itself is beautifully ambiguous." },
              { text: "Loudly break it at the little end and denounce the Big-Endian heretics.", favor: 20, integrity: -10, response: "The Emperor beams. You have chosen a party in a war fought over breakfast — a sharp satire of religious zealotry." },
              { text: "Break it at the big end — that’s how you’ve always done it.", favor: -25, integrity: 5, response: "Gasps. Several High-Heel courtiers whisper that you are a secret agent of Blefuscu." }
            ]
          },
          {
            item: "⛵ The Fleet of Blefuscu",
            inventory: "“I took my knife… cut the cables that fastened the anchors… and with great ease drew fifty of the enemy’s largest men-of-war after me.”",
            prompt: "You have towed the enemy fleet into harbor. Now the Emperor demands more: help him reduce Blefuscu to a province and force every Big-Endian exile to break eggs at the small end.",
            choices: [
              { text: "Refuse: you will never be the instrument of bringing a free and brave people into slavery.", favor: -10, integrity: 25, response: "These are nearly Gulliver’s own words (Part I, ch. 5). The Emperor never forgives him — honesty is a political crime in Lilliput." },
              { text: "Agree, and offer to wade over tomorrow to finish the job.", favor: 25, integrity: -25, response: "The Emperor names you a Nardac, the highest title in the realm. Blefuscu weeps. You are a hero of the empire and a tool of tyranny." },
              { text: "Propose a peace treaty on honorable terms, with freedom of conscience on the egg question.", favor: 15, integrity: 20, response: "Blefuscu’s ambassadors are grateful. Lilliput’s hawks grumble, but the Emperor cannot quite object in public." }
            ]
          }
        ],
        endings: {
          freedom: { title: "Freed — Nardac of Lilliput", text: "The Emperor signs the articles of your liberty. You are free to walk the realm, carefully, without crushing anyone." },
          freedomCompromised: { title: "Free, but at a Price", text: "You are free and honored — but you bought your freedom by flattering a tyrant and joining a war over eggs. Swift would call this success the sharpest satire of all." },
          escape: { title: "Escape to Blefuscu", text: "Your favor ran low, but your conscience is clean. Like Swift’s Gulliver, you learn of articles of impeachment and flee across the channel to Blefuscu — honorable, and homeless." },
          impeached: { title: "Impeached", text: "The council votes to blind you and slowly starve you — which Reldresal calls a ‘lenity.’ Swift reminds us how cruelty disguises itself as mercy." }
        }
      }
    },

    /* ================================================================
       4. THE OLD MAN AND THE SEA
       ================================================================ */
    {
      id: "oldman",
      art: "gulf",            // voxel scene drawn by art.js
      artAlt: "Voxel Cuban fishing village with thatched shacks and a palm, an old man in a skiff with a patched sail, and a great marlin leaping on the end of his line.",
      title: "The Old Man and the Sea",
      altTitle: "A novella",
      author: "Ernest Hemingway",
      era: "Modernist Fiction",
      eraKey: "modernist",
      date: "1952",
      genre: "Novella (Modernist realism / parable)",
      accent: "#1d5f73",
      emblem: "≈",
      hook: "After eighty-four days without a fish, an old Cuban fisherman hooks the catch of his life — and must fight the sea to keep it.",
      keywords: ["endurance", "dignity", "pride", "nature", "defeat", "cuba", "fishing", "marlin", "modernism", "hemingway", "iceberg", "christ"],

      context: {
        author:
          "Ernest Hemingway (1899–1961) grew up in Oak Park, Illinois, and trained as a reporter at the Kansas City Star, where he learned short sentences and vigorous English. Wounded as a Red Cross ambulance driver in Italy in 1918, he joined the ‘Lost Generation’ of expatriate writers in 1920s Paris alongside Gertrude Stein, Ezra Pound and F. Scott Fitzgerald. His novels The Sun Also Rises (1926), A Farewell to Arms (1929) and For Whom the Bell Tolls (1940) made him famous. From 1939 to 1960 he lived at Finca Vigía near Havana, fishing the Gulf Stream on his boat, Pilar. He won the Pulitzer Prize in 1953 and the Nobel Prize in Literature in 1954, cited partly for ‘his mastery of the art of narrative, most recently demonstrated in The Old Man and the Sea.’",
        historical:
          "Published in full in Life magazine on 1 September 1952 — selling over five million copies in two days — and then as a book by Scribner’s, the novella revived Hemingway’s reputation after the poorly received Across the River and Into the Trees (1950). The story grew from an anecdote he recorded in Esquire in 1936 about an old Cuban fisherman whose giant marlin was devoured by sharks; it is set in and around the village of Cojímar. Stylistically it is a late Modernist work built on Hemingway’s ‘iceberg theory’ (from Death in the Afternoon, 1932): the writer omits what both he and the reader know, so the deeper meaning lies beneath a plain, repetitive surface. Written in the aftermath of World War II, it is often read as a parable of endurance, of the artist’s struggle, and of dignity in loss.",
        facts: [
          ["Published", "1 September 1952 (Life magazine; Scribner’s)"],
          ["Awards", "Pulitzer Prize for Fiction (1953); cited in Nobel Prize (1954)"],
          ["Setting", "A fishing village near Havana, Cuba, and the Gulf Stream"],
          ["Narration", "Third-person limited, with Santiago’s spoken and inner monologue"],
          ["Style", "Iceberg theory: omission, simple diction, repetition"]
        ]
      },

      plot: [
        { heading: "The Unlucky Fisherman", text: "Santiago, an old Cuban fisherman, has gone eighty-four days without catching a fish. The village considers him salao, the worst form of unlucky. His young friend Manolin, who began fishing with him at age five, was ordered by his parents to join a luckier boat after the first forty barren days, but the boy still helps him carry gear, brings him food and talks baseball with him, especially about the great Joe DiMaggio. That night Santiago dreams, as he often does, of lions playing on the beaches of Africa." },
        { heading: "Out Too Far", text: "On the eighty-fifth day, Santiago rows far beyond the other fishermen into the Gulf Stream. At noon an enormous marlin takes his bait deep below. Unable to pull it up, Santiago holds the line across his back as the fish tows his skiff out to sea for two days and nights. He talks to himself, to a tired warbler, and to the fish, which he calls his brother. His left hand cramps; he eats raw tuna and dolphin fish for strength and repeatedly wishes the boy were with him." },
        { heading: "The Kill", text: "On the third day the marlin begins to circle. Half-blind with exhaustion, Santiago draws it close and drives his harpoon into its heart. The fish is longer than his skiff. He lashes it alongside and sets sail for home, imagining the price it will fetch." },
        { heading: "The Sharks", text: "Within an hour, a mako shark follows the trail of blood. Santiago kills it with the harpoon but loses the weapon and rope. Then come the shovel-nosed galanos; he lashes his knife to an oar and fights until the blade snaps, then uses a club and finally the boat’s tiller. By the time he reaches harbor at night, the sharks have stripped the marlin to its skeleton. ‘I went out too far,’ he admits." },
        { heading: "Return and Renewal", text: "Santiago shoulders his mast and staggers up the hill to his shack, falling several times, then sleeps face down with his arms outstretched. In the morning, fishermen measure the skeleton at eighteen feet; tourists mistake it for a shark. Manolin weeps over Santiago’s wounded hands and vows to fish with him again, no matter his parents’ wishes. The old man sleeps and dreams again of the lions." }
      ],

      characters: [
        { name: "Santiago", role: "The aging fisherman, physically worn but spiritually unbroken. A ‘code hero’ who meets suffering with courage, skill and grace." },
        { name: "Manolin", role: "The devoted boy Santiago taught to fish. Represents youth, love, continuity and the hope of passing on wisdom." },
        { name: "The Marlin", role: "Santiago’s great adversary and ‘brother’ — noble, beautiful and worthy. Their struggle is a contest of equals." },
        { name: "The Sharks (Mako and Galanos)", role: "Destructive forces of nature, loss and time that strip away Santiago’s prize. The proud mako differs from the scavenging galanos." },
        { name: "Martin", role: "The owner of the Terrace café who quietly sends food to Santiago — an example of the village’s understated kindness." },
        { name: "Pedrico", role: "A villager who looks after Santiago’s skiff and receives the marlin’s head." },
        { name: "Joe DiMaggio (offstage)", role: "The Yankees’ star, a fisherman’s son who played through a painful bone spur — Santiago’s model of grace under pain." },
        { name: "The Tourists", role: "Outsiders in the final scene who misunderstand the skeleton completely, underscoring how unseen Santiago’s achievement is." }
      ],

      themes: [
        { name: "Endurance and Dignity in Defeat", text: "Santiago loses his catch but not his spirit. The novella separates material defeat from moral victory: ‘A man can be destroyed but not defeated.’" },
        { name: "Pride: Glory and Hubris", text: "Pride drives Santiago to go ‘out too far’ and fuels his heroic perseverance. He wonders whether he killed the fish for pride, recognizing pride as both his strength and his tragic flaw." },
        { name: "Kinship with Nature", text: "Santiago loves and respects the sea (la mar), the birds and the marlin even as he kills. Hemingway presents a world where life feeds on life, and nobility lies in honoring one’s adversary." },
        { name: "Youth, Age and Mentorship", text: "The bond between Santiago and Manolin shows wisdom passed across generations. The boy’s devotion at the end promises continuity beyond individual loss." },
        { name: "Christian Suffering and Redemption", text: "Santiago’s wounded hands, his cry ‘Ay’ (like a man feeling nails driven through his hands), the mast carried uphill and his outstretched arms in sleep evoke Christ’s Passion, transforming a fishing story into a parable." },
        { name: "The Artist’s Struggle", text: "Many readers see Santiago as a figure for Hemingway himself: an aging craftsman producing a masterpiece, only to have critics (the sharks) tear it apart." }
      ],

      symbols: [
        { symbol: "The Marlin", meaning: "The ideal goal or worthy adversary; a mirror of Santiago’s own nobility. Its destruction raises the question of what remains when the prize is lost." },
        { symbol: "The Sharks", meaning: "Destructive forces — time, nature, critics, fate — that devour achievement. They do not, however, devour Santiago’s spirit." },
        { symbol: "The Lions on the Beach", meaning: "Santiago’s recurring dream of youth, strength and peace. Their playfulness suggests a vitality that survives old age." },
        { symbol: "Joe DiMaggio", meaning: "The model of quiet excellence and playing through pain; links Santiago to a modern, mythic heroism." },
        { symbol: "Santiago’s Hands", meaning: "Instruments of craft and suffering; cut and cramped, they evoke the stigmata and the cost of endurance." },
        { symbol: "The Mast and Outstretched Arms", meaning: "Clear crucifixion imagery: Santiago carries the mast up the hill like a cross and sleeps in a cruciform posture." },
        { symbol: "The Skeleton", meaning: "Evidence of both triumph and loss. To the village it is proof of his greatness; to the tourists, meaningless." },
        { symbol: "The Patched Sail", meaning: "Furled and patched with flour sacks, it ‘looked like the flag of permanent defeat’ — yet the man beneath it is undefeated." }
      ],

      quotes: [
        { text: "Everything about him was old except his eyes and they were the same color as the sea and were cheerful and undefeated.", speaker: "Narrator (opening)", analysis: "Introduces the contrast between body and spirit that structures the whole novella. ‘Undefeated’ anticipates the ending." },
        { text: "It is better to be lucky. But I would rather be exact. Then when luck comes you are ready.", speaker: "Santiago", analysis: "Santiago’s ethic of craft: discipline and precision matter more than fortune, which no one controls." },
        { text: "Fish, I love you and respect you very much. But I will kill you dead before this day ends.", speaker: "Santiago", analysis: "Captures the paradox of love and violence in Santiago’s relationship with nature: he honors what he must destroy." },
        { text: "But man is not made for defeat. A man can be destroyed but not defeated.", speaker: "Santiago", analysis: "The thematic heart of the book and of Hemingway’s ‘code’: the body can be broken, but dignity and will remain one’s own." },
        { text: "Now is no time to think of what you do not have. Think of what you can do with what there is.", speaker: "Santiago", analysis: "A practical, stoic philosophy of resilience; Santiago improvises weapons from oar, knife, club and tiller." },
        { text: "“And what beat you,” he thought. “Nothing,” he said aloud. “I went out too far.”", speaker: "Santiago", analysis: "Santiago acknowledges his pride without self-pity. It was not an enemy but his own ambition that cost him the fish." }
      ],
      quoteSource: "Ernest Hemingway, The Old Man and the Sea (Scribner, 1952). Brief quotations for educational commentary.",

      game: {
        // TENSION GAME: questions are shuffled. Right answer: marlin reelPerCorrect metres closer
        // and tension eases by relaxPerCorrect. Wrong answer: tension rises by tensionPerWrong.
        type: "tension",
        title: "Battle in the Gulf Stream",
        intro: "The marlin is hooked 100 meters out. Each correct answer reels it 20 meters closer. Each wrong answer strains the line — if tension reaches 100%, the line snaps and the great fish is lost. Think like Santiago: be exact, so that when luck comes you are ready.",
        startDistance: 100,
        reelPerCorrect: 20,
        tensionPerWrong: 30,
        relaxPerCorrect: 5,
        // Shown when the game ends. "caught" = distance reaches 0 m; "snapped" = tension reaches 100%.
        endings: {
          caught: { title: "The Marlin Is Landed", text: "Eighteen feet of fish lashed alongside your skiff. But remember how the novella goes on: the sharks will come on the long sail home, and what Santiago keeps is not the fish but his dignity. “A man can be destroyed but not defeated.”" },
          snapped: { title: "The Line Parts", text: "With a crack the line goes slack and the great fish is gone. Santiago would not waste time on self-pity: “Now is no time to think of what you do not have.” Study the database and cast again." }
        },
        questions: [
          { q: "How many days has Santiago gone without catching a fish when the novella opens?", options: ["40", "84", "87", "100"], answer: 1, note: "Eighty-four days. Manolin left after the first forty, on his parents’ orders." },
          { q: "Why does Manolin no longer fish in Santiago’s boat?", options: ["He moved to Havana", "He is afraid of the sea", "His parents ordered him to a luckier boat", "Santiago sent him away"], answer: 2, note: "After forty fishless days his parents called Santiago salao and sent the boy to a lucky boat." },
          { q: "Which baseball player does Santiago idolize?", options: ["Babe Ruth", "Joe DiMaggio", "Jackie Robinson", "Lou Gehrig"], answer: 1, note: "DiMaggio, the son of a fisherman, played through the pain of a bone spur — a model for Santiago’s endurance." },
          { q: "What does Santiago dream of throughout the story?", options: ["His late wife", "Lions on the beaches of Africa", "A great storm", "Catching a whale"], answer: 1, note: "The lions symbolize youth, strength and peace; he dreams of them in the very last line." },
          { q: "Which shark is the first to attack the marlin?", options: ["A hammerhead", "A mako (dentuso)", "A tiger shark", "A whale shark"], answer: 1, note: "The proud mako, a worthy predator, is followed by the scavenging shovel-nosed galanos." },
          { q: "What weapon does Santiago lose when he kills the first shark?", options: ["His knife", "His club", "His harpoon", "His tiller"], answer: 2, note: "The mako sinks with his harpoon and rope; he then lashes his knife to an oar." },
          { q: "Which of Santiago’s hands cramps during the struggle?", options: ["The right", "The left", "Both", "Neither"], answer: 1, note: "His left hand cramps ‘like a claw’ and he calls it a traitor." },
          { q: "How long was the marlin, according to the fishermen who measure it?", options: ["Eight feet", "Twelve feet", "Eighteen feet", "Thirty feet"], answer: 2, note: "Eighteen feet from nose to tail — longer than Santiago’s skiff." },
          { q: "Complete Santiago’s famous line: “A man can be destroyed but not ___.”", options: ["broken", "defeated", "forgotten", "afraid"], answer: 1, note: "‘A man can be destroyed but not defeated’ — the thematic heart of the novella." },
          { q: "What do the tourists at the end mistake the marlin’s skeleton for?", options: ["A whale", "A shark", "A swordfish", "A crocodile"], answer: 1, note: "Their ignorance underscores how unseen and private Santiago’s triumph is." },
          { q: "What is Hemingway’s stylistic principle of leaving meaning beneath a plain surface called?", options: ["Stream of consciousness", "The iceberg theory", "Magical realism", "Free indirect discourse"], answer: 1, note: "Only one-eighth of an iceberg shows above water; the rest of the meaning lies beneath." },
          { q: "What crucifixion image appears when Santiago returns home?", options: ["He prays in the church", "He carries the mast uphill and sleeps with arms outstretched", "He kneels by the sea", "He wears a crown of seaweed"], answer: 1, note: "Christian imagery transforms his suffering into a parable of endurance and redemption." }
        ]
      }
    }
  ],

  /* ================================================================
     COMPARATIVE MATRIX
     Each row: label + one value per work, in the same order as `works`.
     ================================================================ */
  comparison: [
    { label: "Era & Date", values: ["Classical Athens, c. 429 BCE", "Late-medieval England, c. 1375–1400", "Augustan / Enlightenment Britain, 1726", "Post-WWII Modernism, 1952"] },
    { label: "Genre & Form", values: ["Verse tragedy for the festival stage", "Alliterative chivalric romance in four fitts", "Prose satire parodying travel writing", "Spare realist novella / parable"] },
    { label: "Protagonist", values: ["Oedipus, King of Thebes — brilliant, proud investigator", "Sir Gawain — Arthur’s most courteous knight", "Lemuel Gulliver — gullible ship’s surgeon", "Santiago — aging, unlucky Cuban fisherman"] },
    { label: "Central Conflict", values: ["Man vs. Fate (and self): the search for Laius’s killer", "Man vs. Self: perfect chivalric virtue vs. the love of life", "Man vs. Society: the folly of nations and of human nature", "Man vs. Nature (and age): the marlin and the sharks"] },
    { label: "Core Themes", values: ["Fate & free will; sight vs. insight; limits of reason", "Honesty (trawþe); courtesy vs. chastity; shame & grace", "Relativity of perspective; political & religious satire; pride", "Endurance; dignity in defeat; pride; kinship with nature"] },
    { label: "Key Symbolism", values: ["Eyes/blindness, the crossroads, swollen feet", "Pentangle, green girdle, the three hunts", "Size & scale, eggs, heels, Houyhnhnms & Yahoos", "Marlin, sharks, lions, the skeleton"] },
    { label: "Hero’s Flaw or Limit", values: ["Rash anger and over-confidence in his own intellect", "A small concealment born of fear for his life", "Credulity and pride — later, misanthropy", "Pride: he ‘went out too far’"] },
    { label: "Outcome", values: ["Self-blinding and exile — knowledge as catastrophe", "Humbled return; failure worn as a badge of honor", "Alienation from humanity; satire turns on the reader", "Material loss, spiritual victory; renewal through Manolin"] }
  ],

  /* ================================================================
     QUOTE BANNER — one famous line per work, rotated on the landing page.
     `gloss` is optional (used for the Middle English line).
     ================================================================ */
  quoteBanner: [
    { workId: "oedipus", text: "Alas, how dreadful to have wisdom where it profits not the wise!", speaker: "Tiresias, Oedipus Rex (trans. Jebb)" },
    { workId: "gawain", text: "Bot for ȝe lufed your lyf; þe lasse I yow blame.", gloss: "But because you loved your life, I blame you the less.", speaker: "The Green Knight, Sir Gawain and the Green Knight, l. 2368" },
    { workId: "gulliver", text: "I cannot but conclude the bulk of your natives to be the most pernicious race of little odious vermin that nature ever suffered to crawl upon the surface of the earth.", speaker: "The King of Brobdingnag, Gulliver’s Travels, Part II, ch. 6" },
    { workId: "oldman", text: "A man can be destroyed but not defeated.", speaker: "Santiago, The Old Man and the Sea" }
  ],

  /* ================================================================
     CREDITS — replace with your group's names
     ================================================================ */
  /* ================================================================
     REFERENCES (APA 7th edition) — shown in the References card at the
     bottom of the page. `title` is italicized; `links` are the "read the
     work" buttons. Keep entries in alphabetical order (APA style).
     ================================================================ */
  // Grouped by work. Each source has a `kind` (Text, Audiobook, Study guide …),
  // the APA citation split around the italic `title`, and the `url`.
  // `action` is the button label. Retrieval dates are for undated web pages.
  references: [
    {
      workId: "oedipus",
      sources: [
        { kind: "Text", action: "Read the play",
          before: "Sophocles. (1887). ", title: "The Oedipus tyrannus of Sophocles",
          after: " (R. C. Jebb, Ed. & Trans.). Cambridge University Press. (Original work published ca. 429 B.C.E.)",
          url: "http://www.perseus.tufts.edu/hopper/text?doc=Perseus:text:1999.01.0192",
          note: "Perseus Digital Library, Tufts University. The quotations in this archive use Jebb’s translation." },
        { kind: "Audiobook", action: "Listen free",
          before: "Sophocles. (2010). ", title: "Oedipus rex",
          after: " (F. Storr, Trans.; LibriVox volunteers, Narrs.) [Audiobook]. LibriVox. (Original work published ca. 429 B.C.E.)",
          url: "https://librivox.org/oedipus-rex-by-sophocles/" },
        { kind: "Study guide", action: "Open study guide",
          before: "LitCharts. (n.d.). ", title: "Oedipus Rex: Plot summary",
          after: ". Retrieved November 26, 2026, from",
          url: "https://www.litcharts.com/lit/oedipus-rex/summary" }
      ]
    },
    {
      workId: "gawain",
      sources: [
        { kind: "Text", action: "Read the poem (PDF)",
          before: "", title: "Sir Gawain and the Green Knight",
          after: " (W. A. Neilson, Trans.). (n.d.). In Parentheses Publications, York University. (Original work composed ca. 1375–1400)",
          url: "https://www.yorku.ca/inpar/sggk_neilson.pdf",
          note: "Middle English quotations in this archive follow British Library MS Cotton Nero A.x." },
        { kind: "Audiobook", action: "Watch / listen",
          before: "Altrusian Grace Media. (n.d.). ", title: "Sir Gawain and the Green Knight - Full audiobook with text and music",
          after: " [Video]. YouTube.",
          url: "https://www.youtube.com/watch?v=GaZ_dXmuHRo" },
        { kind: "Study guide", action: "Open study guide",
          before: "LitCharts. (n.d.). ", title: "Sir Gawain and the Green Knight: Plot summary",
          after: ". Retrieved November 26, 2026, from",
          url: "https://www.litcharts.com/lit/sir-gawain-and-the-green-knight/summary" }
      ]
    },
    {
      workId: "gulliver",
      sources: [
        { kind: "Text", action: "Read the novel",
          before: "Swift, J. (1726). ", title: "Travels into several remote nations of the world, by Lemuel Gulliver",
          after: " [Gulliver’s travels]. Benjamin Motte.",
          url: "https://www.gutenberg.org/ebooks/829",
          note: "Free e-text from Project Gutenberg." },
        { kind: "Audiobook", action: "Listen free",
          before: "Swift, J. (2007). ", title: "Gulliver’s travels",
          after: " (L. Driver, Narr.) [Audiobook]. LibriVox. (Original work published 1726)",
          url: "https://librivox.org/gullivers-travels-by-jonathan-swift/" },
        { kind: "Study guide", action: "Open study guide",
          before: "LitCharts. (n.d.). ", title: "Gulliver’s Travels: Plot summary",
          after: ". Retrieved November 26, 2026, from",
          url: "https://www.litcharts.com/lit/gulliver-s-travels/summary" }
      ]
    },
    {
      workId: "oldman",
      sources: [
        { kind: "Text", action: "Borrow the book",
          before: "Hemingway, E. (1952). ", title: "The old man and the sea",
          after: ". Charles Scribner’s Sons.",
          url: "https://archive.org/details/oldmansea0000erne",
          note: "Still under copyright, so there is no free full text or free audiobook. The Internet Archive lends this 1952 Scribner edition with a free account." },
        { kind: "Study guide", action: "Open study guide",
          before: "LitCharts. (n.d.). ", title: "The Old Man and the Sea: Plot summary",
          after: ". Retrieved November 26, 2026, from",
          url: "https://www.litcharts.com/lit/the-old-man-and-the-sea/summary" }
      ]
    }
  ],

  members: [
    { name: "Danilyn Krixtin M. Baraquiel", workId: "oedipus", role: "Research & writing — Oedipus Rex" },
    { name: "Polly Cristy P. Madrilejos", workId: "gawain", role: "Research & writing — Sir Gawain and the Green Knight" },
    { name: "Jayson P. Buenosaires", workId: "gulliver", role: "Research & writing — Gulliver’s Travels" },
    { name: "Carelyn A. Macabuhay", workId: "oldman", role: "Research & writing — The Old Man and the Sea" }
  ]
};
