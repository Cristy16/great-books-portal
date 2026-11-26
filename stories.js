/* ==========================================================================
   Great Books — stories.js
   The Story Mode scripts: one playable retelling per book (window.STORIES).
   story.js runs them; books.js supplies every Codex entry.

   HOW A STORY IS BUILT
   A story has `stats` (meters), `chapters` and `endings`. Each chapter has
   a `scene` (backdrop), a `cast` (characters on stage), an optional
   `epigraph` and `lens` (the "Literary Lens" card shown when it ends), and a
   list of `nodes` that play in order.

   NODE TYPES (`type`; a node with no type is "say")
   say        { who, text }                         one line of dialogue
   choice     { who, prompt, options: [...] }       each option: { text, reply, replyWho, next, add, set, codex, item }
   hub        { prompt, places: [...], exit }       explore places in any order; each place's scene must lead back to the hub
   check      { if: "temper >= 50", then, else }    branch on a stat, a flag, or a challenge result (res.<nodeId>.<field>)
   challenge  { game, pick, init, map, intro }      runs one of the book's mini-games (pick = which questions/rounds/stages)
   hold       { text, label, ms, pass, fail }       press-and-hold (Space/Enter or mouse/touch)
   tap        { title, text, count, ms, pass, fail } click every target before time runs out
   scene      { scene, cast }                       change the backdrop or the characters, then continue
   ending     { ending: "<id>" }                    finish the story with one of `endings`

   Any node or option can also carry effects:
     add: { stat: +n }   set: { flag: true }   item: { id, name, text }   codex: "theme:Name"
   Codex references point into books.js:  theme:<name>, symbol:<symbol>,
   character:<name>, quote:<index>, plot:<index>. Names must match exactly
   (including curly apostrophes ’).

   `next` jumps to a node id; without it the next node in the list plays,
   and the chapter ends after its last node.
   Backdrops: palace, crossroads, hall, chamber, chapel, court, harbour,
   shack, seaNight, any landing-page scene (thebes, camelot, lilliput, gulf,
   snow, night …), or "fishing:<distance>:<tension>:<play|caught|snapped>".
   Characters: see `cast` in art.js (oedipus, jocasta, creon, priest,
   tiresias, messenger, shepherd, gawain, lady, bertilak, greenKnight,
   arthur, guide, gulliver, emperor, reldresal, flimnap, santiago, manolin …).
   ========================================================================== */
window.STORIES = {

  /* ====================================================================
     OEDIPUS REX — "The Investigation of Thebes"
     ==================================================================== */
  oedipus: {
    id: 'oedipus',
    title: 'The Investigation of Thebes',
    minutes: '8–10',
    blurb: 'You are Oedipus, the clever king who once saved Thebes. Now plague is killing the city, and Apollo says a murderer must be found. Question Creon, the prophet Tiresias, Queen Jocasta and two old shepherds. Your choices shape what kind of king you are, but the Truth meter keeps rising whatever you do.',
    itemsLabel: 'Evidence',
    itemsHint: 'Clues you uncover in the investigation will be pinned here.',
    names: { priest: 'Priest of Zeus', chorus: 'Chorus of Theban Elders', messenger: 'Messenger from Corinth', shepherd: 'Old Shepherd', oedipusBlind: 'Oedipus' },
    stats: [
      { id: 'truth', label: 'Truth revealed', start: 0, hud: true, suffix: '%', cls: 'meter-red' },
      { id: 'temper', label: 'Temper', start: 20, hud: true, suffix: '', cls: 'meter-gold' }
    ],
    chapters: [
      {
        id: 'plague', title: 'The Plague', scene: 'thebes', cast: ['oedipus', 'priest'],
        summary: 'Thebes is dying. Its people kneel at the palace doors and beg their king for help.',
        lens: { ref: 'theme:Pollution and Responsibility', text: 'Dramatic irony means the audience knows what a character does not. Sophocles’ first audience already knew the myth, so every promise Oedipus makes to hunt the killer sounded like a promise to destroy himself. The plague also carries a Greek idea, miasma: one person’s hidden crime can pollute a whole city.' },
        nodes: [
          { text: 'Thebes, before the royal palace. Smoke rises from every altar. The crops are blighted, the herds are dying and children are born dead. The people have come to their king.' },
          { who: 'priest', text: 'Oedipus, greatest of men: you freed us once from the Sphinx and her cruel song. Free us again. The city is drowning in death.', codex: 'symbol:The Plague' },
          { type: 'choice', who: 'oedipus', prompt: 'Your people kneel before you. How do you answer them?', options: [
            { text: 'I know your pain. Each of you grieves for himself, but I grieve for the whole city.', codex: 'theme:The Ruler and the City', add: { temper: -5 },
              reply: 'The suppliants bow their heads. This is the Oedipus of the opening scene: a king who suffers alongside his people.' },
            { text: 'I have already acted. I sent Creon to Delphi to ask Apollo what we must do.', add: { truth: 5 },
              reply: 'He moves before anyone asks him to. Oedipus is nothing if not quick, and that quickness will drive the whole play.' },
            { text: 'Leave it to me. I solved the Sphinx alone, and I will solve this alone.', add: { temper: 15 }, codex: 'theme:The Limits of Human Reason',
              reply: 'Confidence in his own mind is his greatest gift. The play will show it is also his greatest danger.' }
          ] },
          { type: 'scene', cast: ['oedipus', 'creon'] },
          { who: 'creon', text: 'News from Delphi, my lord, and it is good news if we handle it rightly. Apollo commands us to drive out a pollution that we are sheltering in this land.', codex: 'character:Creon' },
          { who: 'creon', text: 'King Laius was murdered. The god says his killers are here, in Thebes, and the plague will not lift until they are punished.', add: { truth: 10 },
            item: { id: 'oracle', name: 'Apollo’s oracle', text: 'The plague comes from the unpunished murder of King Laius. The killer is living in Thebes.' } },
          { id: 'oe.hub1', type: 'hub', who: 'oedipus', prompt: 'Before you act, what do you want to know?', need: 2, places: [
            { id: 'how', label: 'Ask Creon how Laius died', next: 'oe.how' },
            { id: 'why', label: 'Ask why no one investigated', next: 'oe.why' },
            { id: 'chorus', label: 'Listen to the Chorus of elders', next: 'oe.chorus' }
          ], exit: { label: 'Proclaim your edict to the city', next: 'oe.edict' } },
          { id: 'oe.how', who: 'creon', text: 'He set out to consult the oracle and never came home. Every man with him was killed except one servant, who fled. He said robbers fell upon them: not one man, but many.',
            item: { id: 'robbers', name: 'The survivor’s story', text: 'The one survivor of the attack on Laius said “robbers” (plural) killed the king.' } },
          { who: 'oedipus', text: 'Robbers? How would robbers dare such a thing unless someone in Thebes had paid them?', next: 'oe.hub1' },
          { id: 'oe.why', who: 'creon', text: 'The Sphinx was at our gates with her riddle. We had to deal with the trouble at our feet and let the mystery go.', codex: 'symbol:The Sphinx’s Riddle' },
          { who: 'oedipus', text: 'Then I will bring it all to light again. Whoever killed Laius might strike at me too. In helping him, I help myself.', add: { truth: 5 }, next: 'oe.hub1' },
          { id: 'oe.chorus', who: 'chorus', text: 'Sorrows beyond number! The whole city is sick, and no spear of thought can defend us. One life after another flies off like a bird, swifter than fire, to the shore of the god of the dead.' },
          { who: 'chorus', text: 'Golden daughter of Zeus, Athena, and Apollo the archer: shine on us and drive away this god of death!', next: 'oe.hub1' },
          { id: 'oe.edict', type: 'choice', who: 'oedipus', prompt: 'The whole city is listening. Proclaim your edict.', options: [
            { text: 'Let the killer come forward. He will suffer nothing worse than exile.', add: { truth: 5 },
              reply: 'A merciful offer. But no one steps forward, because the killer does not know he is the killer.' },
            { text: 'I curse the murderer: may he wear out his life in misery. And if he lives in my own house with my knowledge, may this curse fall on me.', add: { truth: 10, temper: 5 }, set: { cursed: true },
              reply: 'Every word lands on the speaker. The audience in 429 BCE knew exactly whom Oedipus was cursing.' }
          ] }
        ]
      },

      {
        id: 'prophet', title: 'The Prophet', scene: 'palace', cast: ['oedipus', 'tiresias'], epigraph: 'quote:0',
        summary: 'On Creon’s advice you have sent for Tiresias, the blind seer of Apollo.',
        lens: { ref: 'theme:Sight, Blindness and Knowledge', text: 'Sophocles puts the play’s central irony on stage in plain sight. The blind man sees the truth, and the king with perfect eyes cannot. By the end, the two will have changed places.' },
        nodes: [
          { text: 'A boy leads the old prophet in by the hand. Tiresias cannot see, but the Thebans say he knows what the gods know.', codex: 'character:Tiresias' },
          { who: 'tiresias', text: 'Alas, how dreadful to have wisdom where it profits not the wise! Send me home. Bear your burden and I will bear mine.', codex: 'quote:0' },
          { type: 'choice', who: 'oedipus', prompt: 'He refuses to speak. What do you do?', options: [
            { text: 'Kneel. “Thebes is dying, old man. If you know anything, I beg you.”', add: { temper: -10 },
              replyWho: 'tiresias', reply: 'You beg for the thing that will ruin you. No. I will not speak.' },
            { text: 'Threaten him. “You would betray your own city? Speak, or I will drag it out of you!”', add: { temper: 15 },
              replyWho: 'tiresias', reply: 'You blame my temper, but you cannot see the one that lives in your own house.' }
          ] },
          { text: 'Insults fly, just as they do in the play, until the prophet is goaded past silence.' },
          { who: 'tiresias', text: 'I say that thou art the slayer of the man whose slayer thou seekest.', codex: 'quote:1', add: { truth: 15 },
            item: { id: 'prophecy', name: 'Tiresias’ accusation', text: '“You are the murderer you seek.” He adds that the killer will turn out to be brother and father to his own children.' } },
          { type: 'choice', who: 'oedipus', prompt: 'A blind beggar has accused the king. How do you respond?', options: [
            { text: '“This is Creon’s plot! He bribed this fraud to steal my throne.”', add: { temper: 20 }, set: { blamedCreon: true },
              reply: 'Exactly what Oedipus does in the play. His brilliance turns into suspicion: he sees a conspiracy everywhere except where the truth actually is.' },
            { text: '“You speak in riddles, and I am the man who answers riddles. Explain yourself.”', add: { temper: 5 },
              replyWho: 'tiresias', reply: 'You were the great solver of riddles. That same skill will be your undoing. This day will show you your birth, and destroy you.' },
            { text: 'Say nothing. Have him led away, and think.', add: { temper: -10 },
              reply: 'A calmer king than the one Sophocles wrote. But silence cannot stop the investigation, because Thebes is still dying.' }
          ] },
          { who: 'tiresias', text: 'The man you seek is here. He seems a foreigner, but he will be found a native Theban: blind, who now has sight; a beggar, who now is rich; feeling his way to a strange land with a staff.', add: { truth: 5 } },
          { who: 'tiresias', text: 'Go inside and work it out. If you find that I have lied, then say I have no skill in prophecy.' }
        ]
      },

      {
        id: 'jocasta', title: 'Where Three Roads Meet', scene: 'palace', cast: ['oedipus', 'jocasta'], epigraph: 'quote:2',
        summary: 'Creon comes to defend himself, and Queen Jocasta steps between the two men.',
        lens: { ref: 'theme:Fate and Free Will', text: 'Jocasta tries to prove that prophecy is worthless, and in doing so she supplies the one detail, the crossroads, that proves it true. Every attempt to escape fate in this story fulfils it: Laius exposing his baby son, and Oedipus fleeing Corinth.' },
        nodes: [
          { who: 'jocasta', text: 'Shame on you both, quarrelling in the street while the city sickens! Listen to me. I will show you that no mortal has the art of prophecy.', codex: 'character:Jocasta' },
          { who: 'jocasta', text: 'An oracle once told Laius he would die at the hands of his own son. But Laius was killed by robbers, at a place where three roads meet.', add: { truth: 5 }, codex: 'symbol:The Crossroads',
            item: { id: 'crossroads', name: 'A place where three roads meet', text: 'Laius was killed where the roads from Delphi and Daulia meet, in Phocis.' } },
          { who: 'jocasta', text: 'And our son? He was not three days old when Laius pinned his ankles together and had him thrown out on a pathless mountain. So much for oracles.', add: { truth: 5 },
            item: { id: 'ankles', name: 'The pinned ankles', text: 'Laius and Jocasta’s baby was abandoned on a mountain with his ankles pinned together.' } },
          { type: 'choice', who: 'oedipus', prompt: '“Where three roads meet.” Something stirs in your memory.', options: [
            { text: 'Press her: “What did Laius look like? How many men were with him?”', add: { truth: 5 },
              replyWho: 'jocasta', reply: 'He was tall, with his hair just touched with grey, and not unlike you in build. There were five men in all, one of them a herald, with a single carriage.' },
            { text: 'Wave it away. It means nothing… and yet you ask anyway.', add: { truth: 5, temper: 5 },
              reply: 'You try to look away, but the detail lodges like a splinter. Five men, says Jocasta: a herald, and one carriage.' }
          ] },
          { type: 'scene', scene: 'crossroads', cast: ['oedipus'] },
          { who: 'oedipus', text: 'Years ago in Corinth, a drunk man at a feast told me I was not my father’s son. I went to Delphi to ask. Apollo did not answer me. He only foretold that I would kill my father and lie with my mother.' },
          { who: 'oedipus', text: 'So I fled Corinth to make sure it could never come true. On the road, where three roads meet, a herald and an old man in a carriage tried to drive me off the path. The old man struck me with his goad. I killed him, and all of them, I thought.', add: { truth: 10 }, codex: 'character:Oedipus' },
          { type: 'challenge', game: 'riddle', pick: [0, 1, 2], label: 'Flashback',
            title: 'The Riddle of the Sphinx', intro: 'Memory pulls you further back, to the road into Thebes and the creature on the rock. Answer as you once did. Tiresias’ voice will help you if you stumble.' },
          { type: 'scene', scene: 'palace', cast: ['oedipus', 'jocasta'] },
          { who: 'jocasta', text: 'One hope remains. The survivor said robbers, many of them. If he still says many, it was not you. One man is not many.' },
          { type: 'choice', who: 'oedipus', prompt: 'Send for the survivor, an old shepherd of Laius’ household?', options: [
            { text: '“Bring him here at once. I must know.”' },
            { text: '“Send for him, though I dread what he will say.”', add: { temper: -5 },
              reply: 'For the first time, the king who wants to know everything is afraid of knowing.' }
          ] }
        ]
      },

      {
        id: 'messenger', title: 'The Messenger', scene: 'thebes', cast: ['oedipus', 'messenger', 'jocasta'],
        summary: 'Before the shepherd arrives, a stranger comes up the road from Corinth.',
        lens: { ref: 'character:The Messenger from Corinth', text: 'Aristotle singled out this scene in the Poetics. The Messenger comes to free Oedipus from fear and does the opposite. Reversal (peripeteia) and recognition (anagnorisis) arrive together, which Aristotle thought was the finest way to build a tragedy.' },
        nodes: [
          { who: 'messenger', text: 'Good news, my lord, from Corinth! The people there will make you their king. Old Polybus is dead.' },
          { type: 'choice', who: 'oedipus', prompt: 'Polybus, the man you believe is your father, is dead.', options: [
            { text: '“Dead! Then the oracle was false. I never killed my father!”', add: { temper: 5 },
              replyWho: 'jocasta', reply: 'You see? Why should mortal man fear, for whom the decrees of Fortune are supreme? ’Tis best to live at random, as one may.', codex: 'quote:2' },
            { text: '“How did he die? Was it treachery, or sickness?”',
              replyWho: 'messenger', reply: 'Sickness and old age, my lord. The scales of a long life tipped him gently into sleep.' }
          ] },
          { who: 'oedipus', text: 'But my mother, Merope, is still alive. I cannot go home while she lives.' },
          { who: 'messenger', text: 'Is that what frightens you? Then be at peace. Polybus and Merope were not your parents.', add: { truth: 10 } },
          { who: 'messenger', text: 'I gave you to them myself. A shepherd from Laius’ house handed you to me on Mount Cithaeron. Your ankles were pinned together, and I set them free. That is how you got your name.', add: { truth: 5 }, codex: 'symbol:Oedipus’s Feet',
            item: { id: 'name', name: 'Your name', text: 'Oidipous means “swollen foot,” after the ankles that were pinned when you were a baby.' } },
          { who: 'jocasta', text: 'Oedipus, for the gods’ sake, if you care for your own life, stop this search. My own suffering is enough.' },
          { type: 'choice', who: 'oedipus', prompt: 'Jocasta begs you to stop.', options: [
            { text: '“No. I must know who I am, whatever it costs.”' },
            { text: '“…Very well. Let the past stay buried.”', next: 'oe.stop' }
          ] },
          { who: 'jocasta', text: 'Unhappy man! That is the only name I can call you now, and the last word I will ever speak to you.' },
          { type: 'scene', cast: ['oedipus', 'shepherd', 'messenger'] },
          { text: 'Jocasta runs into the palace. Guards bring in the old shepherd, who will not look you in the eye.', codex: 'character:The Shepherd (Herdsman of Laius)' },
          { type: 'challenge', game: 'riddle', pick: [3], label: 'Interrogation', title: 'Piece the Truth Together',
            intro: 'Before you question the shepherd, put the pieces in order. Who first revealed that you were adopted?' },
          { type: 'choice', who: 'oedipus', prompt: 'The shepherd stalls and refuses to say where the baby came from.', options: [
            { text: 'Threaten him with torture, as the king does in the play.', add: { temper: 15 },
              replyWho: 'shepherd', reply: 'No, no, I will speak! The child came from the house of Laius. The queen herself gave it to me to destroy, because of an oracle that it would kill its parents.' },
            { text: 'Plead with him gently.', add: { temper: -10 },
              replyWho: 'shepherd', reply: 'Forgive me, master. The child came from the house of Laius. The queen herself gave it to me to destroy, because of an oracle that it would kill its parents.' }
          ] },
          { who: 'shepherd', text: 'I pitied it. I gave it to this man to take to another country. If you are the one he says you are, you were born to misery.', add: { truth: 10 }, next: '@end',
            item: { id: 'confession', name: 'The shepherd’s confession', text: 'The baby Jocasta gave away to be killed was saved, carried to Corinth, and raised as the son of Polybus. That baby was you.' } },
          { id: 'oe.stop', cast: ['oedipus', 'jocasta'], text: 'You let the shepherd go unquestioned. Jocasta weeps with relief, and the investigation ends. In the city below, the funeral fires keep burning.' },
          { type: 'ending', ending: 'plague' }
        ]
      },

      {
        id: 'recognition', title: 'Recognition', scene: 'palace', cast: ['oedipus'], epigraph: 'quote:3',
        summary: 'Every piece is in place.',
        nodes: [
          { who: 'oedipus', text: 'Oh, oh! All brought to pass, all true! Thou light, may I now look my last on thee: I who have been found accursed in birth, accursed in wedlock, accursed in the shedding of blood!', codex: 'quote:3', add: { truth: 100 } },
          { text: 'You rush into the palace. A second messenger later tells the city what happened inside. Jocasta had hanged herself, and Oedipus tore the golden brooches from her robe and drove them into his eyes.', codex: 'symbol:Jocasta’s Golden Brooches' },
          { type: 'scene', cast: ['oedipusBlind', 'creon'] },
          { type: 'challenge', game: 'riddle', pick: [4], label: 'The Chorus asks', title: 'Sight and Insight',
            intro: 'The elders look at their blinded king and try to understand what they have seen.' },
          { type: 'choice', who: 'oedipusBlind', prompt: 'Blind, you stand before Creon and the city. What do you say?', options: [
            { text: '“Apollo brought these woes to pass. But the hand that struck my eyes was mine.”', codex: 'quote:4',
              reply: 'Fate wrote the story, and Oedipus claims the final act as his own. This line is the clearest statement of the play’s great tension.' },
            { text: '“Creon, I wronged you. Rule well. Let me hold my daughters once more, and then send me out of Thebes.”', add: { temper: -10 },
              reply: 'Creon brings out Antigone and Ismene. The proud king leaves the stage as a father and an exile.' }
          ] },
          { who: 'chorus', text: 'Therefore, while our eyes wait to see the destined final day, we must call no one happy who is of mortal race, until he hath crossed life’s border, free from pain.', codex: 'quote:5' },
          { type: 'check', if: 'temper >= 50', then: 'oe.end.tyrant', else: 'oe.end.seeing' },
          { id: 'oe.end.tyrant', type: 'ending', ending: 'tyrant' },
          { id: 'oe.end.seeing', type: 'ending', ending: 'seeing' }
        ]
      }
    ],
    endings: [
      { id: 'seeing', title: 'The Seeing Blind Man',
        text: 'You pursued the truth with courage and a measure of patience, and it destroyed you anyway. Like Sophocles’ Oedipus at his best, you chose knowledge over comfort. Blind, you finally see what Tiresias saw from the start.',
        book: 'In the play Oedipus is both things: a devoted king and a furious one. The ending is the same whatever his mood. Jocasta dies, Oedipus blinds himself and Creon takes the throne. Sophocles wants us to feel that Oedipus’ choices mattered even though the outcome was foretold.' },
      { id: 'tyrant', title: 'The Tyrant Undone',
        text: 'Your temper flared at every turn: at the prophet, at Creon, at the shepherd. The play’s Greek title calls Oedipus tyrannos, a ruler who won power by his own brilliance rather than by birth. Your anger hurried the truth along, and the truth was the same.',
        book: 'Oedipus’ rage at Tiresias and his false accusation of Creon are some of the play’s most famous moments. Many readers see them as the hamartia (error or flaw) that Aristotle described. Others argue that his downfall comes from his virtues, his relentless honesty and his love for the city, not from his anger.' },
      { id: 'plague', title: 'The Plague Remains',
        text: 'You stopped. Jocasta’s secret is safe, your marriage stays intact and your eyes stay whole, and Thebes goes on dying, because the polluter is never driven out. This is the one thing Sophocles’ Oedipus will not do: he chooses to know, even though knowing destroys him.',
        book: 'In the play Oedipus refuses Jocasta’s plea and insists on hearing the whole truth. His relentless search is both his heroism and his doom. In ending the search, you saved the man and sacrificed the city.' }
    ]
  },

  /* ====================================================================
     SIR GAWAIN AND THE GREEN KNIGHT — "A Year and a Day"
     ==================================================================== */
  gawain: {
    id: 'gawain',
    title: 'A Year and a Day',
    minutes: '9–10',
    blurb: 'Take up the Green Knight’s Christmas game as Sir Gawain. Ride through a winter wilderness, survive three mornings with your host’s wife, and kneel under the axe at the Green Chapel. Every choice lights or cracks a point of your pentangle.',
    itemsLabel: 'Belongings',
    itemsHint: 'Gifts and tokens you accept will appear here.',
    names: { greenKnight: 'The Green Knight', lady: 'The Lady of the Castle', bertilak: 'The Lord of the Castle', arthur: 'King Arthur', guide: 'The Guide' },
    pentangle: ['generosity', 'fellowship', 'purity', 'courtesy', 'piety'],
    stats: [
      { id: 'chivalry', label: 'Chivalry Score', start: 40, hud: true, cls: 'meter-gold' },
      { id: 'generosity', label: 'Generosity', start: 0, min: -3, max: 3 },
      { id: 'fellowship', label: 'Fellowship', start: 0, min: -3, max: 3 },
      { id: 'purity', label: 'Purity', start: 0, min: -3, max: 3 },
      { id: 'courtesy', label: 'Courtesy', start: 0, min: -3, max: 3 },
      { id: 'piety', label: 'Piety', start: 0, min: -3, max: 3 }
    ],
    chapters: [
      {
        id: 'camelot', title: 'The Beheading Game', scene: 'hall', cast: ['arthur', 'greenKnight'], epigraph: 'quote:0',
        summary: 'Camelot, New Year’s Day. The Christmas feast has lasted fifteen days.',
        lens: { ref: 'symbol:The Axe and the Beheading', text: 'The beheading game is a folk motif much older than this poem; it appears in Irish legend centuries earlier. The poet turns it into a test of trawþe: a promise made in play binds as tightly as one made in earnest.' },
        nodes: [
          { text: 'King Arthur, young and restless, refuses to eat until he has heard of some marvel. The hall glitters with knights and ladies.', codex: 'character:King Arthur' },
          { text: 'The doors crash open. A knight rides into the hall: enormous, and green from his hair to his horse. In one hand he holds a holly bough, and in the other a huge axe.', codex: 'symbol:The Color Green' },
          { who: 'greenKnight', text: 'Where is the ruler of this crowd? I come in peace, as the holly shows. I ask only for a Christmas game. Let any man here strike me one blow with this axe, if he will take one blow from me in return, a year and a day from now.' },
          { who: 'greenKnight', text: 'What, is this Arthur’s house, whose fame runs through so many kingdoms? All your pride is overthrown by one man’s words, and no one dares to answer!' },
          { type: 'scene', cast: ['gawain', 'greenKnight'] },
          { type: 'challenge', game: 'branching', pick: ['s1'], init: { score: 'chivalry' }, map: { score: 'chivalry' }, label: 'Trial 1 of 4', title: 'The Beheading Game',
            intro: 'The court is silent. Arthur, red with shame, grips the axe. You are Gawain, sitting beside the queen. What do you do?',
            byChoice: [{ add: { courtesy: 1, fellowship: 1 } }, { add: { fellowship: -1 } }, { add: { courtesy: -1 } }] },
          { text: 'Whatever you chose, the poem’s Gawain takes the axe, and the story follows him. One stroke, and the green head rolls among the feet of the knights. The body stands up, lifts the head by its hair, and the head opens its eyes and speaks.' },
          { who: 'greenKnight', text: 'Look to it, Gawain, that you seek me out: at the Green Chapel, a year and a day from now. Fail, and be called a coward forever.' },
          { type: 'choice', who: 'gawain', prompt: 'The headless knight rides away. The court laughs nervously, and Arthur hangs the axe above the high table. What do you say?', options: [
            { text: '“A bargain is a bargain. I will keep it, whatever it costs.”', add: { chivalry: 5 }, codex: 'theme:Truth (trawþe) and Keeping One’s Word',
              reply: 'Trawþe, keeping your word, is the virtue the whole poem will test.' },
            { text: '“Let us feast. The year is long.”', codex: 'theme:Games and Testing',
              reply: 'And the court does feast. But the poet warns that a year passes quickly, and never comes back the same.' }
          ] }
        ]
      },

      {
        id: 'journey', title: 'The Journey North', scene: 'snow', cast: ['gawain'], epigraph: 'quote:1',
        summary: 'The seasons turn, and on All Hallows’ Day Gawain rides out to find the Green Chapel.',
        lens: { ref: 'theme:The Ideal and Limits of Chivalry', text: 'The poet spends fifty lines explaining the pentangle: five sets of five virtues woven into one endless knot, so that if one fails, all fail. It is a standard no human being can fully meet, and that is exactly what the next chapter will test.' },
        nodes: [
          { text: 'Spring rains, summer breezes, then autumn winds that strip the leaves. On All Hallows’ Day, Gawain arms himself in silk and steel.', codex: 'plot:1' },
          { text: 'On his shield, painted gold on red, is the pentangle, the endless knot. Inside the shield is an image of the Virgin Mary, so that whenever he looks at it his courage never fails.', codex: 'symbol:The Pentangle' },
          { id: 'ga.hub', type: 'hub', scene: 'snow', cast: ['gawain'], prompt: 'You ride north through Logres, North Wales and the wilderness of the Wirral. What happens on the road?', need: 2, places: [
            { id: 'beasts', label: 'Fight the wolves and wild men of the hills', next: 'ga.beasts' },
            { id: 'ask', label: 'Ask everyone you meet about the Green Chapel', next: 'ga.ask' },
            { id: 'cold', label: 'Camp among the rocks in the sleet', next: 'ga.cold' }
          ], exit: { label: 'Christmas Eve: pray to Mary for shelter', next: 'ga.pray' } },
          { id: 'ga.beasts', text: 'Wolves, wild men of the woods, bulls, bears, boars and giants: the poet lists them all in a single breath, as if they hardly matter. The worst enemy, he says, is the winter.', add: { chivalry: 3 }, next: 'ga.hub' },
          { id: 'ga.ask', text: 'Gawain asks every person he meets whether they have heard of a green knight or a green chapel. Each one politely says no.', add: { courtesy: 1 }, codex: 'character:Gringolet', next: 'ga.hub' },
          { id: 'ga.cold', text: 'He sleeps in his armor among bare rocks, while freezing water pours from the clouds and hangs in icicles above his head.', add: { chivalry: 2 }, codex: 'theme:Nature versus Civilization', next: 'ga.hub' },
          { id: 'ga.pray', who: 'gawain', text: 'Lord, and Mary, gentlest mother so dear: I beg you for some lodging, where I might hear Mass tomorrow.', add: { piety: 1 } },
          { scene: 'hall', cast: ['gawain', 'bertilak'], text: 'He crosses himself three times. Through the trees appears a castle so fine it looks as if it were cut out of paper.' },
          { who: 'bertilak', text: 'Welcome! Everything here is your own, to use as you please.' },
          { text: 'The lord is huge, with a beard as broad and red-brown as a beaver. His wife is more beautiful even than Guinevere. Beside her sits an ancient, wrinkled lady whom everyone treats with honor.' },
          { who: 'bertilak', text: 'The Green Chapel? It is not two miles from here. Rest with us until New Year’s morning. And let us play a game: each day I will go hunting while you rest. At evening we will exchange whatever we have won.' },
          { type: 'choice', who: 'gawain', prompt: 'Agree to the exchange of winnings?', options: [
            { text: '“Gladly. Whatever I win is yours.”', add: { fellowship: 1 },
              replyWho: 'bertilak', reply: 'Then bring the wine! A bargain, sworn. Whatever I catch is yours, and whatever you win is mine.' },
            { text: '“I am your guest, my lord. Your will is mine.”', add: { courtesy: 1 },
              replyWho: 'bertilak', reply: 'Spoken like a true knight of Arthur’s court. Then it is sworn.' }
          ] }
        ]
      },

      {
        id: 'three-days', title: 'The Three Days', scene: 'chamber', cast: ['gawain', 'lady'],
        summary: 'Three hunts outside, three temptations inside. Each evening, you must pay your host what you have won.',
        lens: { ref: 'theme:Love of Life and Human Weakness', text: 'The three hunts run alongside the three temptations: the timid deer, the fierce boar and the cunning fox. On the day of the fox, Gawain is foxy too. He slips out of his promise, not out of greed or lust, but to save his own life.' },
        nodes: [
          { text: 'Day one. Before dawn the lord rides out with horns and hounds to hunt the deer. Inside the castle, Gawain lies in bed behind the curtains.', codex: 'symbol:The Three Hunts' },
          { text: 'The door creaks. The lady of the castle slips in, shuts it behind her, and sits on the edge of his bed.' },
          { who: 'lady', text: 'Good morning, Sir Gawain! You sleep so carelessly that someone could slip right in. Now you are my prisoner, unless we make a truce.', codex: 'character:Lady Bertilak' },
          { type: 'challenge', game: 'branching', pick: ['s2'], init: { score: 'chivalry' }, map: { score: 'chivalry' }, label: 'Trial 2 of 4', title: 'The Lady in the Chamber',
            intro: 'She is clever, beautiful and determined. Courtesy says you must not refuse a lady rudely, and loyalty says you must not betray your host.',
            byChoice: [{ add: { courtesy: 1, purity: 1 } }, { add: { courtesy: -1, purity: 1 } }, { add: { purity: -2, fellowship: -1 }, set: { yielded: true } }] },
          { scene: 'hall', cast: ['gawain', 'bertilak'], text: 'Evening. The lord returns with a mountain of venison and lays it at your feet.' },
          { type: 'choice', who: 'gawain', prompt: 'The exchange of winnings. What do you give your host for the deer?', options: [
            { text: 'Kiss him, exactly as you were kissed.', add: { fellowship: 1 },
              replyWho: 'bertilak', reply: 'Ha! A fine prize. And where did you win it?' },
            { text: 'Give him nothing. You won nothing worth giving.', add: { fellowship: -1, chivalry: -5 },
              reply: 'A small lie. The poem’s Gawain never tells this one: for two days he pays every kiss faithfully.' }
          ] },
          { who: 'gawain', text: 'That was not in our bargain. Ask me no more.', codex: 'quote:1' },
          { scene: 'chamber', cast: ['gawain', 'lady'], text: 'Day two. The lord hunts a huge, savage boar that wounds hounds and men, until he kills it himself in a stream.' },
          { who: 'lady', text: 'You are Gawain, so famous for courtesy, and yet you have forgotten what I taught you yesterday. A courteous knight would claim a kiss. And teach me something of love, since you are its master.' },
          { type: 'choice', who: 'gawain', prompt: 'She asks you to teach her the art of courtly love.', options: [
            { text: 'Answer with wit: you could never teach love to someone who knows it twice as well.', add: { courtesy: 1, purity: 1, chivalry: 3 },
              reply: 'The poet admires this most. Gawain defends himself so gracefully that she leaves with two kisses and no complaint.' },
            { text: 'Tell her plainly that she is a married woman and should leave.', add: { purity: 1, courtesy: -1 },
              replyWho: 'lady', reply: 'How rude! A Gawain without courtesy is no Gawain at all.' }
          ] },
          { scene: 'hall', cast: ['gawain', 'bertilak'], text: 'Evening: the boar’s head for two kisses, paid in full. The lord laughs and swears you will be rich by tomorrow.' },
          { scene: 'chamber', cast: ['gawain', 'lady'], text: 'Day three, the last. The lord rides out after a fox, a cunning beast that doubles back, dodges and slips through hedges.' },
          { who: 'lady', text: 'If you will not take my love, then at least take a token to remember me by: this ring of red gold.' },
          { type: 'choice', who: 'gawain', prompt: 'The ring is worth a fortune.', options: [
            { text: 'Refuse it gently: you have nothing worthy to give her in return.', add: { generosity: 1 } },
            { text: 'Accept it.', add: { purity: -1 },
              reply: 'In the poem Gawain refuses. Accepting a lady’s ring would bind him in a way he could never repay.' }
          ] },
          { who: 'lady', text: 'Then take this instead: my girdle of green silk, embroidered with gold. It is a small thing. But whoever wears it cannot be killed by any man under heaven.', codex: 'symbol:The Green Girdle',
            item: { id: 'girdle', icon: 'girdle', name: 'The green girdle', text: 'A belt of green silk and gold. The lady says that whoever wears it cannot be killed.' } },
          { type: 'challenge', game: 'branching', pick: ['s3'], init: { score: 'chivalry' }, map: { score: 'chivalry' }, label: 'Trial 3 of 4', title: 'The Green Girdle',
            intro: 'Tomorrow you face the axe. The girdle could save your life, but tonight you must give your host everything you have won.',
            byChoice: [{ add: { piety: 1 }, set: { refused: true } }, { add: { fellowship: 1 }, set: { gaveGirdle: true } }, { add: { fellowship: -2 }, set: { hidGirdle: true } }] },
          { type: 'check', if: 'hidGirdle', then: 'ga.d3.hide', else: 'ga.d3.honest' },
          { id: 'ga.d3.hide', scene: 'hall', cast: ['gawain', 'bertilak'], text: 'Evening. You meet your host by the fire and give him three kisses, and nothing more. He hands you a fox’s pelt: “a poor thing, for such precious gifts.” The girdle stays hidden at your waist.' },
          { text: 'That night Gawain goes to a priest and makes his confession, and is absolved, though he keeps the girdle.', next: '@end' },
          { id: 'ga.d3.honest', scene: 'hall', cast: ['gawain', 'bertilak'], text: 'Evening. You give your host three kisses, and everything else you were given. He hands you a fox’s pelt, smiling strangely, as if he already knew.' }
        ]
      },

      {
        id: 'chapel', title: 'The Green Chapel', scene: 'chapel', cast: ['gawain', 'guide'], epigraph: 'quote:2',
        summary: 'New Year’s morning. Snow falls in the dark.',
        nodes: [
          { who: 'guide', text: 'Sir Gawain, the man at that chapel kills everyone who passes, knight or priest. Ride away by another road. I swear by God and all his saints that I will never tell a soul.', codex: 'character:The Guide' },
          { type: 'choice', who: 'gawain', prompt: 'Flee now, and no one will ever know.', options: [
            { text: '“If I fled, I would be a coward who deserves no pardon. I will go to the chapel.”', add: { chivalry: 5, courtesy: 1 },
              replyWho: 'guide', reply: 'Then your blood be on your own head. Farewell!' },
            { text: 'Hesitate, and touch the girdle at your waist.', add: { chivalry: -3 },
              reply: 'But Gawain rides on. In the poem he refuses the guide at once, though he is wearing the girdle.' }
          ] },
          { scene: 'chapel', cast: ['gawain', 'greenKnight'], text: 'The Green Chapel is no church but a hollow, grassy mound beside a stream. From somewhere inside comes a sound like a grindstone: someone is sharpening an axe.', codex: 'symbol:The Green Chapel' },
          { who: 'greenKnight', text: 'Welcome, Gawain! You have kept your appointment like a true man. Take off your helmet and take your pay.' },
          { type: 'hold', who: 'greenKnight', text: 'The first blow. The axe swings down toward your bare neck…', label: 'Hold still', ms: 2200, pass: 'ga.b1.ok', fail: 'ga.b1.flinch' },
          { id: 'ga.b1.flinch', who: 'greenKnight', text: 'You are not Gawain, who is so famous! You flinch before you are hurt. I never flinched when you struck me.', add: { chivalry: -5 }, next: 'ga.b2' },
          { id: 'ga.b1.ok', text: 'You do not move a muscle. (In the poem Gawain flinches at this first stroke. Your Gawain is steadier.)', add: { chivalry: 3 } },
          { id: 'ga.b2', type: 'hold', who: 'greenKnight', text: 'The second blow. He lifts the axe again, high above your head…', label: 'Hold still', ms: 2600, pass: 'ga.b3', fail: 'ga.b2.flinch' },
          { id: 'ga.b2.flinch', who: 'greenKnight', text: 'Again? Then I shall not believe you are Gawain at all.', add: { chivalry: -5 } },
          { id: 'ga.b3', text: 'He stops short, a feint, and laughs. Then the third blow falls.' },
          { type: 'check', if: 'hidGirdle', then: 'ga.nick', else: 'ga.clean' },
          { id: 'ga.nick', text: 'The blade nicks the side of your neck. Bright blood falls on the snow. You leap away and draw your sword: the bargain is paid.' },
          { who: 'greenKnight', text: 'Be calm, knight. The first two blows were feints, for the two days you kept faith with me. The third nicked you because on the third day you failed: the girdle you wear is mine. My own wife wove it, and I sent her to test you.', codex: 'character:The Green Knight / Sir Bertilak de Hautdesert' },
          { type: 'challenge', game: 'branching', pick: ['s4_flawed'], init: { score: 'chivalry' }, map: { score: 'chivalry' }, label: 'Trial 4 of 4', title: 'The Reckoning',
            intro: 'Your host, Bertilak, stands before you, no longer green. He knows everything.',
            byChoice: [{ add: { piety: 1 }, set: { confessed: true } }, { add: { courtesy: -1 } }, { add: { fellowship: -1, piety: -1 } }] },
          { who: 'greenKnight', text: 'Bot for ȝe lufed your lyf; þe lasse I yow blame. You lacked a little loyalty, but only because you loved your life, so I blame you the less.', codex: ['quote:2', 'theme:Shame, Confession and Grace'] },
          { who: 'gawain', text: 'Corsed worth cowarddyse and couetyse boþe! Cursed be cowardice and covetousness both!', codex: 'quote:3' },
          { who: 'greenKnight', text: 'It was Morgan le Fay, who lives in my castle as that ancient lady, who sent me to Camelot to test your court’s pride and to frighten Guinevere.', codex: ['character:Morgan le Fay', 'character:Queen Guinevere'], next: 'ga.home' },
          { id: 'ga.clean', text: 'The blade stops a hair from your skin. You have not a scratch.' },
          { who: 'greenKnight', text: 'Now I know you are true. The first two blows were feints, for the two days you kept faith with me, and the third spares you, because on the third day you kept faith too. I am Bertilak, your host, and it was my wife who tested you.', codex: 'character:The Green Knight / Sir Bertilak de Hautdesert' },
          { who: 'greenKnight', text: 'It was Morgan le Fay, who lives in my castle as that ancient lady, who sent me to Camelot to test your court’s pride.', codex: ['character:Morgan le Fay', 'theme:Shame, Confession and Grace'] },
          { id: 'ga.home', scene: 'hall', cast: ['gawain', 'arthur'], text: 'Gawain rides home through the winter to Camelot.' },
          { type: 'check', if: 'confessed', then: 'ga.home.c', else: 'ga.home.n' },
          { id: 'ga.home.c', who: 'gawain', text: 'Þis is þe bende of þis blame I bere in my nek. This is the band of blame I bear on my neck. I will wear it all my life.', codex: 'quote:4', next: 'ga.home.court' },
          { id: 'ga.home.n', text: 'Gawain tells the court the whole adventure.' },
          { id: 'ga.home.court', text: 'Arthur and his court laugh with relief. Every knight agrees to wear a band of bright green for Gawain’s sake, and it becomes an honor of the Round Table. A later hand adds a motto at the end of the manuscript: Hony soyt qui mal pence, “shame be to him who thinks evil of it.”', codex: 'quote:5' },
          { type: 'check', if: 'hidGirdle', then: 'ga.e.hid', else: 'ga.e.kept' },
          { id: 'ga.e.kept', type: 'check', if: 'chivalry >= 75', then: 'ga.e.unbroken', else: 'ga.e.kept2' },
          { id: 'ga.e.kept2', type: 'check', if: 'chivalry >= 30', then: 'ga.e.errant', else: 'ga.e.disgrace' },
          { id: 'ga.e.hid', type: 'check', if: 'confessed', then: 'ga.e.hid2', else: 'ga.e.kept2' },
          { id: 'ga.e.hid2', type: 'check', if: 'chivalry >= 30', then: 'ga.e.green', else: 'ga.e.errant' },
          { id: 'ga.e.unbroken', type: 'ending', ending: 'unbroken' },
          { id: 'ga.e.green', type: 'ending', ending: 'green' },
          { id: 'ga.e.errant', type: 'ending', ending: 'errant' },
          { id: 'ga.e.disgrace', type: 'ending', ending: 'disgrace' }
        ]
      }
    ],
    endings: [
      { id: 'unbroken', title: 'The Pentangle Unbroken',
        text: 'Flawless in honesty, bravery and courtesy, you kept every bargain and gave back every gift. You are more perfect even than the poem’s Gawain.',
        book: 'No one in the poem manages this. The real Gawain hides the girdle and flinches at the axe. The poet suggests that perfect virtue, the unbroken pentangle, belongs to God, not to people, and that a good knight is measured by how he faces his failures.' },
      { id: 'green', title: 'Knight of the Green Girdle',
        text: 'You stumbled, as Gawain did, and you faced your fault with honesty. Like Camelot, we honor a knight who wears his failure openly.',
        book: 'This is the poem’s own ending. Gawain hides the girdle, confesses at the Green Chapel and wears it home as a badge of shame. Camelot turns that shame into an honor by wearing green bands too. Readers still argue over whether the court understands his lesson or laughs it away.' },
      { id: 'errant', title: 'Errant Knight',
        text: 'Brave at moments, but your courtesy or your honesty faltered when it was tested. The Green Knight sends you home with a lesson, and perhaps a scar.',
        book: 'Gawain’s real test in the poem is not his sword arm but his honesty. Where you faltered, the poem’s Gawain held firm, except in one small thing: the girdle. And he confessed even that.' },
      { id: 'disgrace', title: 'Disgrace of the Round Table',
        text: 'Your conduct proves the Green Knight’s taunt that Camelot’s fame is empty. Go back to the pentangle and its five fives.',
        book: 'The poem’s Gawain never strays this far from the pentangle. His courage answers the Green Knight’s taunt in Fitt 1, even though he is not perfect.' }
    ]
  },

  /* ====================================================================
     GULLIVER'S TRAVELS — "The Man-Mountain"
     ==================================================================== */
  gulliver: {
    id: 'gulliver',
    title: 'The Man-Mountain',
    minutes: '8–10',
    blurb: 'Wake up tied down on the shore of Lilliput, where the people are six inches tall and the politics are even smaller. Survive the inventory, the rope-dancers, a war over eggs and a palace fire. Then decide what to do when a friend at court warns you that your enemies plan to put out your eyes.',
    itemsLabel: 'Pockets',
    itemsHint: 'Things you carry and documents you are given will appear here.',
    names: { emperor: 'Emperor Golbasto', reldresal: 'Reldresal', flimnap: 'Flimnap', gulliver: 'Gulliver' },
    stats: [
      { id: 'favor', label: 'Imperial Favor', start: 30, hud: true, cls: 'meter-blue' },
      { id: 'integrity', label: 'Integrity', start: 50, hud: true, cls: 'meter-green' }
    ],
    chapters: [
      {
        id: 'shore', title: 'Shipwreck', scene: 'lilliput', cast: [],
        summary: 'May 1699. The ship Antelope strikes a rock in a storm off the coast of Van Diemen’s Land.',
        lens: { ref: 'quote:0', text: 'Swift makes the reader do the measuring. Gulliver’s everyday belongings become marvels to the Lilliputians, and later, in Brobdingnag, Gulliver himself becomes the marvel. Nothing is great or little except by comparison.' },
        nodes: [
          { text: 'You swim until you can swim no more, stagger ashore, and fall asleep on short, soft grass.', codex: 'plot:0' },
          { text: 'You wake at dawn and cannot move. Your arms and legs are tied to the ground, and even your long hair is pegged down. Something is walking up your leg and onto your chest: a human creature not six inches high, with a bow and arrow.', codex: 'character:Lemuel Gulliver' },
          { type: 'choice', who: 'gulliver', prompt: 'Forty more of them are climbing onto you.', options: [
            { text: 'Struggle, and tear your left arm free.', add: { favor: -10 },
              reply: 'A hundred tiny arrows sting your hand like needles, and another volley strikes your face. Gulliver tries this too, once.' },
            { text: 'Lie still, and show them that you mean no harm.', add: { favor: 10, integrity: 5 },
              reply: 'You put a finger to your mouth to show you are hungry. Ladders go up, and baskets of meat and bread arrive, then barrels of wine.' }
          ] },
          { text: 'A great man of the court climbs up and makes a long speech. You understand none of it. Later you learn that they call you Quinbus Flestrin: the Man-Mountain.' },
          { scene: 'court', cast: ['gulliver', 'emperor:small'], who: 'emperor', text: 'Before the Man-Mountain may have his liberty, two of our officers will search his pockets and record everything they find.', codex: 'character:The Emperor of Lilliput (Golbasto Momarem Evlame Gurdilo Shefin Mully Ully Gue)' },
          { type: 'challenge', game: 'diplomacy', pick: [0, 1], init: { favor: 'favor', integrity: 'integrity' }, map: { favor: 'favor', integrity: 'integrity' }, label: 'The Inventory', title: 'Diplomat in Lilliput',
            intro: 'Two officers climb into your pockets with pen and paper. How you handle their questions will decide how the court sees you.',
            byChoice: [{}, { set: { keptSpectacles: true } }, {}] },
          { text: 'The inventory is read to the court in solemn Lilliputian prose. Your handkerchief is “a great piece of coarse cloth, large enough to cover the carpet of his Majesty’s chief room of state.”', codex: 'theme:Perspective and Relativity',
            item: { id: 'inventory', icon: 'scroll', name: 'The Lilliputian inventory', text: 'An official list of everything in your pockets, written as if each object were a wonder of the world.' } }
        ]
      },

      {
        id: 'court', title: 'Life at Court', scene: 'court', cast: ['gulliver', 'reldresal:small'], epigraph: 'quote:1',
        summary: 'You may now walk the capital, Mildendo, stepping very carefully over its walls.',
        lens: { ref: 'theme:Political Satire', text: 'Swift’s first readers would have recognized everything: the High-Heels and Low-Heels as the Tories and Whigs, Flimnap as Prime Minister Robert Walpole, and the egg war as the Catholic–Protestant conflicts between England and France. The satire works by shrinking real quarrels until they look as small as they really are.' },
        nodes: [
          { id: 'gu.hub', type: 'hub', scene: 'court', cast: ['gulliver', 'reldresal:small'], prompt: 'Where do you go in Mildendo?', need: 2, places: [
            { id: 'rope', label: 'Watch the rope-dancing', next: 'gu.rope' },
            { id: 'heels', label: 'Visit Reldresal, the Principal Secretary', next: 'gu.heels' },
            { id: 'temple', label: 'Look around the old temple where you sleep', next: 'gu.temple' }
          ], exit: { label: 'Attend the Emperor’s state dinner', next: 'gu.dinner' } },
          { id: 'gu.rope', cast: ['gulliver', 'flimnap:small'], text: 'Candidates for high office dance on a slender white thread stretched above the ground. Whoever leaps highest without falling gets the job. The treasurer, Flimnap, is the best dancer of all: he cuts a caper a full inch higher than anyone.', codex: ['symbol:Rope-Dancing', 'character:Flimnap'] },
          { type: 'choice', who: 'gulliver', prompt: 'One candidate falls and nearly breaks his neck. The court applauds the winner.', options: [
            { text: 'Applaud with the court.', add: { favor: 5, integrity: -5 } },
            { text: 'Ask why skill on a rope qualifies a man to run the treasury.', add: { favor: -5, integrity: 5 },
              reply: 'An awkward silence. No one in Lilliput has ever asked this question aloud.' }
          ], next: 'gu.hub' },
          { id: 'gu.heels', who: 'reldresal', text: 'We suffer from two great evils: violent factions at home, and the threat of invasion from abroad. For seventy moons, two parties have struggled here, the Tramecksan and the Slamecksan: the High-Heels and the Low-Heels.', codex: ['symbol:High Heels and Low Heels', 'character:Reldresal'] },
          { who: 'reldresal', text: 'His Majesty wears the lowest heels at court. But the heir, we fear, leans toward the High-Heels. One of his heels is higher than the other, so he hobbles when he walks.', next: 'gu.hub' },
          { id: 'gu.temple', text: 'You sleep in an ancient temple, abandoned after a terrible murder there years ago. The Lilliputians have chained your left leg to it with ninety-one chains, each as thick as a lady’s watch chain.', codex: 'symbol:Size and Scale', next: 'gu.hub' },
          { id: 'gu.dinner', cast: ['gulliver', 'emperor:small'], text: 'At dinner you learn how the great war began. Long ago, the Emperor’s grandfather cut his finger breaking an egg at the big end, so his father commanded everyone to break their eggs at the small end.', codex: 'symbol:The Eggs (Big-Endians vs. Little-Endians)' },
          { text: 'Six rebellions followed. Eleven thousand people chose death rather than break their eggs at the small end. The exiled Big-Endians fled to Blefuscu, and now the two empires are at war.', codex: 'theme:Religious Faction and War' },
          { type: 'challenge', game: 'diplomacy', pick: [2], init: { favor: 'favor', integrity: 'integrity' }, map: { favor: 'favor', integrity: 'integrity' }, label: 'The State Dinner', title: 'The Egg Question',
            intro: 'A boiled egg is set before you, and the whole court goes quiet.' }
        ]
      },

      {
        id: 'war', title: 'War with Blefuscu', scene: 'harbour', cast: ['gulliver', 'emperor:small'],
        summary: 'Blefuscu has gathered a fleet in its harbor to invade Lilliput.',
        lens: { ref: 'theme:Pride and Human Corruption', text: 'Gulliver’s refusal to enslave Blefuscu is his most honorable act in Lilliput, and it is exactly what ruins him at court. Swift’s point is bitter: in politics, a great service is soon forgotten, and a single refusal never is.' },
        nodes: [
          { who: 'emperor', text: 'Blefuscu’s fleet lies at anchor, ready to sail against us. Man-Mountain, will you help your Emperor?' },
          { text: 'You wade across the channel at high tide: about seventy yards wide, and only six feet deep in the middle. The Blefuscudians see you coming and leap from their ships in terror.' },
          { type: 'tap', title: 'Cut the Anchor Cables', text: 'Arrows rain on your face and hands. Cut the cable of every warship before the archers find your eyes.', label: 'Quick!', count: 5, ms: 9000, icon: 'anchor', targetLabel: 'Anchor cable', pass: 'gu.fleet.ok', fail: 'gu.fleet.slow' },
          { id: 'gu.fleet.slow', type: 'check', if: 'keptSpectacles', then: 'gu.spec', else: 'gu.nospec' },
          { id: 'gu.spec', text: 'An arrow strikes your eye, but the spectacles you hid from the inventory save you, just as they save Gulliver in the book. You finish cutting the cables, slower but safe.', next: 'gu.fleet.done' },
          { id: 'gu.nospec', text: 'An arrow grazes your eye. You surrendered your spectacles honestly, so you finish the job half-blinded with tears.', add: { favor: -5 }, next: 'gu.fleet.done' },
          { id: 'gu.fleet.ok', text: 'Snap, snap, snap. You tie the cables together and pull fifty enemy warships behind you like toy boats.', add: { favor: 10 } },
          { id: 'gu.fleet.done', who: 'emperor', text: 'Long live the most puissant Emperor of Lilliput! For this service you are made a Nardac, the highest title in our realm.' },
          { type: 'challenge', game: 'diplomacy', pick: [3], init: { favor: 'favor', integrity: 'integrity' }, map: { favor: 'favor', integrity: 'integrity' }, label: 'The Emperor’s Demand', title: 'The Fleet of Blefuscu',
            intro: 'Victory is not enough for the Emperor. He wants all of Blefuscu.',
            byChoice: [{ set: { refused: true } }, { set: { agreed: true } }, { set: { treaty: true } }] }
        ]
      },

      {
        id: 'fire', title: 'Fire and Impeachment', scene: 'court', cast: ['gulliver', 'emperor:small'],
        summary: 'Midnight. Shouts wake you: the Empress’s apartments are on fire.',
        lens: { ref: 'character:Skyresh Bolgolam', text: 'Swift’s Lilliputians describe cruelty as kindness. Blinding the man who saved them is called “lenity” (mercy), and starving him slowly is presented as a thrifty solution. Notice how the official language hides what is actually being done.' },
        nodes: [
          { text: 'The Lilliputians’ buckets are the size of thimbles, and the fire is spreading fast.' },
          { type: 'choice', who: 'gulliver', prompt: 'The palace will burn to the ground.', options: [
            { text: 'Put it out the only quick way you can, however undignified.', add: { favor: -10, integrity: 5 }, set: { fire: true },
              reply: 'In the book, Gulliver puts out the fire by urinating on it. The palace is saved, and the Empress never forgives the insult.' },
            { text: 'Run to the sea and carry water back in your hat.', add: { favor: -5 },
              reply: 'Too slow. Half the apartments burn before you return, and the Empress blames you anyway.' }
          ] },
          { scene: 'court', cast: ['gulliver', 'reldresal:small'], text: 'Weeks later, a friend at court visits you secretly at night in a closed sedan chair.' },
          { type: 'check', if: 'agreed', then: 'gu.art.agreed', else: 'gu.art.refused' },
          { id: 'gu.art.refused', who: 'reldresal', text: 'Your enemies have drawn up Articles of Impeachment against you. Treason, for the fire. Treason, for refusing to destroy Blefuscu. Treason, for being friendly with the Blefuscudian ambassadors.', next: 'gu.art' },
          { id: 'gu.art.agreed', who: 'reldresal', text: 'Even your services have made you enemies. Your enemies have drawn up Articles of Impeachment: treason, for the fire, and treason, for being too friendly with the Blefuscudian ambassadors. They say you are too powerful to trust.' },
          { id: 'gu.art', text: 'He hands you a copy.', item: { id: 'articles', icon: 'scroll', name: 'Articles of Impeachment', text: 'Charges of treason against the Man-Mountain: the palace fire, his dealings with Blefuscu, and (if he refused) his refusal to conquer it.' } },
          { who: 'reldresal', text: 'The Admiral, Bolgolam, wanted you put to a painful death. I argued for mercy: they will only put out your eyes. The Emperor’s lenity is famous.', codex: 'character:Skyresh Bolgolam' },
          { type: 'choice', who: 'gulliver', prompt: 'The council meets in three days. What will you do?', options: [
            { text: 'Flee to Blefuscu tonight.', set: { fled: true },
              reply: 'You slip away before dawn and wade across to Blefuscu, where the people welcome you.' },
            { text: 'Stay, and plead your case before the Emperor.', set: { plead: true },
              reply: 'You go to the palace and stand outside the council chamber, waiting for the Emperor to hear you.' },
            { text: 'Trust in the Emperor’s famous mercy, and submit.', set: { submit: true },
              reply: 'You sit down outside the temple and wait for the council to decide.' }
          ] }
        ]
      },

      {
        id: 'voyages', title: 'Three More Voyages', scene: 'harbour', cast: ['gulliver'], epigraph: 'quote:5',
        summary: 'Whatever happens in Lilliput, Gulliver will go to sea again, three more times.',
        nodes: [
          { id: 'gu.v.hub', type: 'hub', scene: 'harbour', cast: ['gulliver'], prompt: 'Look ahead to Gulliver’s later voyages. Which one do you want to glimpse?', need: 2, places: [
            { id: 'brob', label: 'Part II: Brobdingnag, the land of giants', next: 'gu.v.brob' },
            { id: 'laputa', label: 'Part III: Laputa, the flying island', next: 'gu.v.laputa' },
            { id: 'houy', label: 'Part IV: the land of the Houyhnhnms', next: 'gu.v.houy' }
          ], exit: { label: 'Return to the verdict in Lilliput', next: 'gu.verdict' } },
          { id: 'gu.v.brob', text: 'Now Gulliver is the tiny one. He proudly tells the giant King about England’s laws, wars and gunpowder, and the King is horrified.', codex: 'character:The King of Brobdingnag' },
          { text: '“I cannot but conclude the bulk of your natives to be the most pernicious race of little odious vermin that nature ever suffered to crawl upon the surface of the earth.”', codex: ['quote:2', 'quote:3'], next: 'gu.v.hub' },
          { id: 'gu.v.laputa', text: 'An island of absent-minded mathematicians floats in the sky. Below, at the Grand Academy of Lagado, a projector has spent eight years trying to extract sunbeams out of cucumbers.', codex: ['symbol:Laputa, the Flying Island', 'quote:4', 'theme:The Limits of Reason and Science'], next: 'gu.v.hub' },
          { id: 'gu.v.houy', text: 'Gulliver serves a race of wise, rational horses, the Houyhnhnms, and comes to despise the filthy human-like Yahoos, and then all of humanity. Back home, he prefers to talk to the horses in his stable.', codex: ['symbol:Houyhnhnms and Yahoos', 'theme:Misanthropy and the Unreliable Narrator'], next: 'gu.v.hub' },
          { id: 'gu.verdict', scene: 'court', cast: ['gulliver', 'emperor:small'], type: 'check', if: 'fled', then: 'gu.e.escape', else: 'gu.v2' },
          { id: 'gu.v2', type: 'check', if: 'submit', then: 'gu.e.impeached', else: 'gu.v3' },
          { id: 'gu.v3', type: 'check', if: 'favor >= 65', then: 'gu.v4', else: 'gu.e.impeached' },
          { id: 'gu.v4', type: 'check', if: 'integrity >= 50', then: 'gu.e.freedom', else: 'gu.e.compromised' },
          { id: 'gu.e.escape', type: 'ending', ending: 'escape' },
          { id: 'gu.e.impeached', type: 'ending', ending: 'impeached' },
          { id: 'gu.e.freedom', type: 'ending', ending: 'freedom' },
          { id: 'gu.e.compromised', type: 'ending', ending: 'freedomCompromised' }
        ]
      }
    ],
    endings: [
      { id: 'freedom', title: 'Freed, Nardac of Lilliput',
        text: 'Your favor at court was high enough, and your conscience clean enough, that the Emperor tears up the Articles and signs your liberty. You may walk the realm freely, carefully, without crushing anyone.',
        book: 'This never happens in the book. Swift’s Gulliver serves the Emperor brilliantly and is impeached anyway, because one honorable refusal outweighs every service. Your ending is a happier Lilliput than Swift believed in.' },
      { id: 'freedomCompromised', title: 'Free, but at a Price',
        text: 'You are free and honored, but you bought your freedom by flattering a tyrant and taking sides in a war over eggs. Swift would call this success the sharpest satire of all.',
        book: 'In the book, Gulliver refuses to help enslave Blefuscu. You chose differently, and the court rewarded you for it. That is exactly the kind of politics Swift was attacking.' },
      { id: 'escape', title: 'Escape to Blefuscu',
        text: 'You wade across the channel to Blefuscu. There you find a real boat, a full-sized one washed ashore, and sail home to England, honorable and homeless.',
        book: 'This is the book’s ending to Part I. Warned by a friend, Gulliver flees to Blefuscu before he can be blinded, finds an overturned boat, and makes his way home. It is the first of his four escapes.' },
      { id: 'impeached', title: 'Impeached',
        text: 'The council votes to put out your eyes and slowly starve you, a sentence it officially calls “lenity.” Your trust in the Emperor’s mercy was misplaced.',
        book: 'Swift’s Gulliver escapes before this sentence can be carried out. Swift uses it to show how cruelty can dress itself up as mercy, and how a court can turn on the man who saved it.' }
    ]
  },

  /* ====================================================================
     THE OLD MAN AND THE SEA — "The Eighty-Fifth Day"
     ==================================================================== */
  oldman: {
    id: 'oldman',
    title: 'The Eighty-Fifth Day',
    minutes: '8–10',
    blurb: 'You are Santiago, an old Cuban fisherman who has gone eighty-four days without a fish. Row out too far, hook the greatest marlin of your life, and hold on for three days. Then protect your catch from the sharks on the long sail home. Your Spirit, not the fish, decides how the story ends.',
    itemsLabel: 'Gear',
    itemsHint: 'Your fishing gear and what happens to it will be recorded here.',
    names: { santiago: 'Santiago', manolin: 'Manolin' },
    stats: [
      { id: 'spirit', label: 'Spirit', start: 50, hud: true, cls: 'meter-gold' },
      { id: 'stamina', label: 'Stamina', start: 70, hud: true, cls: 'meter-green' },
      { id: 'marlin', label: 'The great fish', start: 100, hud: true, suffix: '%', cls: 'meter-blue', showIf: 'caught' },
      { id: 'strain', label: 'Strain', start: 0 }
    ],
    chapters: [
      {
        id: 'salao', title: 'Salao', scene: 'gulf', cast: ['santiago', 'manolin'],
        summary: 'A fishing village near Havana, in the evening.',
        lens: { ref: 'theme:Youth, Age and Mentorship', text: 'Hemingway introduces Santiago through what others think of him: salao (cursed with bad luck) to the village, but a teacher and friend to Manolin. The boy’s love is the first sign that the old man is not as defeated as he looks.' },
        nodes: [
          { text: 'Santiago fishes alone, in a skiff, on the Gulf Stream. He has gone eighty-four days without catching a fish.', codex: 'character:Santiago' },
          { text: 'The village calls him salao, the worst kind of unlucky. His sail is patched with flour sacks, and furled it looks like the flag of permanent defeat. But his eyes are the color of the sea, and they are cheerful and undefeated.', codex: ['symbol:The Patched Sail', 'quote:0'] },
          { who: 'manolin', text: 'I could go with you again. We’ve made some money.', codex: 'character:Manolin' },
          { who: 'santiago', text: 'No. You are with a lucky boat. Stay with them.' },
          { id: 'om.hub', type: 'hub', scene: 'gulf', cast: ['santiago', 'manolin'], prompt: 'It is evening in the village. How do you spend it?', need: 2, places: [
            { id: 'terrace', label: 'Have a beer with Manolin at the Terrace', next: 'om.terrace' },
            { id: 'baseball', label: 'Talk baseball', next: 'om.baseball' },
            { id: 'shack', label: 'Go back to the shack', next: 'om.shack' }
          ], exit: { label: 'Sleep, and set out before dawn', next: 'om.sleep' } },
          { id: 'om.terrace', text: 'Some of the younger fishermen make fun of the old man. The older ones look at him and are sad. Martin, who owns the Terrace, sends food over without being asked.', codex: 'character:Martin', add: { spirit: 3 }, next: 'om.hub' },
          { id: 'om.baseball', who: 'santiago', text: 'Have faith in the Yankees, my son. Think of the great DiMaggio.', codex: 'symbol:Joe DiMaggio' },
          { who: 'manolin', text: 'His father was a fisherman. Maybe he was as poor as we are and would understand.', codex: 'character:Joe DiMaggio (offstage)', add: { spirit: 3 }, next: 'om.hub' },
          { id: 'om.shack', scene: 'shack', cast: ['santiago'], text: 'The shack is made of tough palm leaves. Inside are a bed, a table and one chair. On the wall hang pictures of the Sacred Heart of Jesus and the Virgin of Cobre. There was once a tinted photograph of his wife too, but he took it down because it made him too lonely.' },
          { who: 'santiago', text: 'Eighty-five is a lucky number. Tomorrow I will go far out.', add: { stamina: 5 }, next: 'om.hub' },
          { id: 'om.sleep', scene: 'shack', cast: ['santiago'], text: 'He sleeps, and dreams. Not of storms, or women, or great fish, but of lions playing like young cats on the beaches of Africa.', codex: 'symbol:The Lions on the Beach' }
        ]
      },

      {
        id: 'far', title: 'Out Too Far', scene: 'gulf', cast: ['santiago'], epigraph: 'quote:1',
        summary: 'Before dawn on the eighty-fifth day, he rows out of the harbor.',
        lens: { ref: 'theme:Pride: Glory and Hubris', text: 'Going “too far out” is both Santiago’s glory and his mistake. The same pride that lets him hook the greatest fish of his life will leave him far from help when the sharks come.' },
        nodes: [
          { text: 'He rows past the other boats into the dark. He hears flying fish leave the water and speaks to them as friends. He always thinks of the sea as la mar, a woman who gives or withholds great favors.', codex: 'theme:Kinship with Nature' },
          { type: 'choice', who: 'santiago', prompt: 'The other boats spread out over the near water. How far do you go?', options: [
            { text: 'Stay with the others, close to shore.', add: { spirit: -5 },
              reply: 'Safe water. But eighty-four days of safe water have caught nothing. Santiago turns the skiff and rows on, far out, where the big fish are.' },
            { text: 'Row out farther than anyone, where the great fish are.', add: { spirit: 5, stamina: -5 } }
          ] },
          { who: 'santiago', text: 'It is better to be lucky. But I would rather be exact. Then when luck comes you are ready.', codex: 'quote:1' },
          { text: 'At noon, a hundred fathoms down, something takes the sardines on his hook. A gentle pull, then a weight greater than anything he has ever felt.', set: { hooked: true },
            item: [{ id: 'line', icon: 'scroll', name: 'Fishing lines', text: 'Four lines, with reserve coils, baited with sardines.' }, { id: 'harpoon', icon: 'scroll', name: 'Harpoon and rope', text: 'For the kill, when the fish comes close enough.' }] },
          { scene: 'fishing:100:20:play', who: 'santiago', text: 'He is a great fish, and I must convince him.' },
          { type: 'choice', who: 'santiago', prompt: 'The fish swims steadily away, towing the whole skiff out to sea.', options: [
            { text: 'Brace the line across your back and let him tow you.', add: { stamina: -5, spirit: 5 },
              reply: 'This is what Santiago does. For two days and nights the fish pulls the boat out to sea, and the old man holds on.' },
            { text: 'Tie the line to the boat and rest.',
              reply: 'One surge from the fish would snap a tied line. Santiago knows this, so he unties it and holds it in his hands.' },
            { text: 'Cut the line. He is too big for one old man.', next: 'om.cut' }
          ] },
          { who: 'santiago', text: 'I wish I had the boy. To help me and to see this.', next: '@end' },
          { id: 'om.cut', text: 'You cut the line. The great fish is gone, and so is the story Hemingway wrote. You row home with nothing on the eighty-fifth day.' },
          { type: 'ending', ending: 'salao' }
        ]
      },

      {
        id: 'nights', title: 'Two Days and Two Nights', scene: 'seaNight', cast: ['santiago'], epigraph: 'quote:2',
        summary: 'Night falls, and the fish is still pulling.',
        lens: { ref: 'character:The Marlin', text: 'Santiago calls the marlin his brother and says he has never seen anything greater or more noble. In Hemingway’s world, a worthy opponent gives the struggle its meaning, so killing the fish is a victory and a loss at once.' },
        nodes: [
          { text: 'The line cuts into the old man’s shoulders. He folds a sack across them as padding and leans against the bow.' },
          { type: 'choice', who: 'santiago', prompt: 'The first watch of the night. What do you do?', options: [
            { text: 'Eat the raw tuna, though you do not want it.', add: { stamina: 15 },
              reply: 'He eats it all, slowly, chewing well, to keep up his strength for the fish.' },
            { text: 'Talk to the fish.', add: { spirit: 5 }, codex: 'quote:2',
              replyWho: 'santiago', reply: 'Fish, I love you and respect you very much. But I will kill you dead before this day ends.' },
            { text: 'Sleep a little, with the line under your body.', add: { stamina: 10 },
              reply: 'He sleeps and dreams of the lions again. When he wakes, the line is still running out through his fingers.' }
          ] },
          { scene: 'fishing:90:30:play', text: 'Dawn. A small, tired warbler lands on the line to rest after flying over the sea.' },
          { type: 'choice', who: 'santiago', prompt: 'The bird is resting on your line.', options: [
            { text: 'Tell it to rest, and then to go in and take its chance, like any man or bird or fish.', add: { spirit: 5 } },
            { text: 'Ignore it, and keep your eyes on the line.' }
          ] },
          { text: 'The fish lurches suddenly and pulls him down onto the bow, cutting his hand. Then his left hand cramps, tight as a claw.', add: { stamina: -15 }, codex: 'symbol:Santiago’s Hands' },
          { type: 'hold', who: 'santiago', text: 'Your left hand is cramped shut. Hold the line with your right hand until the cramp lets go.', label: 'Hold the line', ms: 2600, pass: 'om.uncramp', fail: 'om.slip' },
          { id: 'om.slip', text: 'The line slips through your fingers and burns. You catch it again, but you have lost line, and strength.', add: { stamina: -10 } },
          { id: 'om.uncramp', text: 'Slowly the hand opens again on its own.' },
          { scene: 'seaNight', text: 'The second night. He thinks of the great DiMaggio playing with a bone spur in his heel, and of the time in Casablanca when he arm-wrestled the strongest man on the docks for a day and a night, and won.', add: { spirit: 5 } },
          { scene: 'fishing:60:30:play', text: 'The third day. The fish begins to circle, and each circle brings him a little closer.' },
          { type: 'check', if: 'stamina < 50', then: 'om.tired', else: 'om.strong' },
          { id: 'om.tired', text: 'You are faint with exhaustion, and the line is already tight.', setStat: { strain: 40 }, next: 'om_fight' },
          { id: 'om.strong', text: 'You ate and rested when you could, and your hands are steady.', setStat: { strain: 0 } },
          { id: 'om_fight', type: 'challenge', game: 'tension', pick: [0, 1, 2, 3, 6, 10, 8], init: { tension: 'strain' }, label: 'The Third Day', title: 'Battle in the Gulf Stream',
            intro: 'Each right answer reels the marlin twenty meters closer. Each mistake strains the line. If the tension reaches 100%, the line snaps.' },
          { type: 'check', if: 'res.om_fight.state == snapped', then: 'om.lost', else: 'om.kill' },
          { id: 'om.kill', scene: 'fishing:0:20:caught', text: 'He drives the harpoon into the fish’s side, just behind the great chest fin. The marlin leaps high out of the water, showing all his length and width, then falls with a crash that drenches the old man and the skiff.', add: { spirit: 10 }, set: { caught: true } },
          { who: 'santiago', text: 'He is two feet longer than the skiff. I am a tired old man. But I have killed this fish, which is my brother.', codex: 'symbol:The Marlin', next: '@end' },
          { id: 'om.lost', scene: 'fishing:100:100:snapped', text: 'The line parts with a crack. After three days, the great fish is gone into the deep.' },
          { type: 'ending', ending: 'lost' }
        ]
      },

      {
        id: 'sharks', title: 'The Sharks', scene: 'fishing:0:0:caught', cast: ['santiago'], epigraph: 'quote:3',
        summary: 'He lashes the marlin alongside and sails for home. For an hour he is happy.',
        lens: { ref: 'theme:Endurance and Dignity in Defeat', text: 'The sharks take everything Santiago won, yet the chapter is not a story of defeat. Hemingway separates what a man can lose (the fish, his weapons, his strength) from what he cannot: how he behaves while losing it.' },
        nodes: [
          { text: 'Then the first shark comes, following the trail of blood: a mako, the dentuso, fast, beautiful and afraid of nothing.', codex: ['character:The Sharks (Mako and Galanos)', 'symbol:The Sharks'] },
          { type: 'choice', who: 'santiago', prompt: 'The mako’s jaws close on the marlin.', options: [
            { text: 'Drive the harpoon into its head.', add: { marlin: -25, spirit: 5 },
              reply: 'You strike its brain and it dies, but it sinks, taking your harpoon and rope down with it.' },
            { text: 'Beat at it with an oar.', add: { marlin: -35 },
              reply: 'The oar is useless against the mako. You grab the harpoon and kill it, but it sinks with harpoon and rope.' }
          ] },
          { text: 'About forty pounds of the fish are gone.', item: { id: 'harpoonLost', icon: 'scroll', name: 'Harpoon and rope (lost)', text: 'Lost to the first shark, the mako.' } },
          { who: 'santiago', text: 'But man is not made for defeat. A man can be destroyed but not defeated.', codex: 'quote:3', add: { spirit: 5 } },
          { text: 'Two hours later come two galanos, the shovel-nosed sharks, scavengers. He lashes his knife to the end of an oar.' },
          { type: 'choice', who: 'santiago', prompt: 'The galanos tear at the fish.', options: [
            { text: 'Fight with the knife on the oar.', add: { marlin: -20, stamina: -10, spirit: 5 },
              reply: 'You kill them both, but they have taken a quarter of the fish, and on the next shark the knife blade snaps.' },
            { text: 'Let them feed, and save your strength.', add: { marlin: -35, spirit: -10 },
              reply: 'They take whatever they want. Santiago never chooses this: he fights every shark that comes.' }
          ] },
          { who: 'santiago', text: 'Now is no time to think of what you do not have. Think of what you can do with what there is.', codex: 'quote:4' },
          { scene: 'seaNight', text: 'At sunset more sharks come, and he fights them with the club. At midnight a whole pack arrives.' },
          { type: 'hold', who: 'santiago', text: 'Midnight. The pack is tearing at the fish. Swing the tiller, and keep swinging.', label: 'Fight', ms: 3000, pass: 'om.fought', fail: 'om.gaveup', onPass: { add: { spirit: 10 } }, onFail: { add: { spirit: -10 } } },
          { id: 'om.gaveup', text: 'Your arms give out. The sharks feed until there is nothing left to eat.', next: 'om.after' },
          { id: 'om.fought', text: 'You fight until the tiller snaps against a shark’s head. Then there is nothing left to fight for: the fish is gone.' },
          { id: 'om.after', who: 'santiago', text: '“And what beat you?” he thinks. “Nothing,” he says aloud. “I went out too far.”', codex: 'quote:5', setStat: { marlin: 0 } }
        ]
      },

      {
        id: 'lions', title: 'The Lions', scene: 'gulf', cast: ['santiago'],
        summary: 'He reaches the harbor long after midnight. Everyone is asleep.',
        nodes: [
          { type: 'hold', who: 'santiago', text: 'He takes down the mast, shoulders it, and starts up the hill to his shack.', label: 'Carry the mast', ms: 3000, pass: 'om.top', fail: 'om.fall' },
          { id: 'om.fall', text: 'He falls and lies there with the mast across his shoulders, then gets up again. He has to sit down five times before he reaches home.' },
          { id: 'om.top', scene: 'shack', cast: ['santiago'], text: 'In the shack he lies face down on the newspapers, with his arms straight out and the palms of his hands turned up.', codex: ['symbol:The Mast and Outstretched Arms', 'theme:Christian Suffering and Redemption'] },
          { scene: 'shack', cast: ['santiago', 'manolin'], text: 'In the morning the boy comes, sees his hands, and starts to cry.' },
          { who: 'manolin', text: 'Now we fish together again.' },
          { who: 'santiago', text: 'No. I am not lucky. I am not lucky anymore.' },
          { who: 'manolin', text: 'The hell with luck. I’ll bring the luck with me.', add: { spirit: 5 } },
          { scene: 'gulf', cast: [], text: 'Down on the shore, the fishermen measure the skeleton: eighteen feet from nose to tail. Pedrico takes the head to use in fish traps.', codex: ['symbol:The Skeleton', 'character:Pedrico'] },
          { text: 'A tourist sees the great white spine with its huge tail and asks a waiter what it is. “Tiburon,” he says, meaning to explain what the sharks did, and she thinks it was a shark.', codex: ['character:The Tourists', 'theme:The Artist’s Struggle'] },
          { type: 'check', if: 'spirit >= 90', then: 'om.e.lions', else: 'om.e.destroyed' },
          { id: 'om.e.lions', scene: 'shack', cast: ['santiago', 'manolin'], text: 'Up the road, in his shack, the old man is sleeping again. The boy sits beside him, watching. The old man is dreaming about the lions.' },
          { type: 'ending', ending: 'lions' },
          { id: 'om.e.destroyed', scene: 'shack', cast: ['santiago', 'manolin'], text: 'The old man sleeps. The boy sits beside him and watches.' },
          { type: 'ending', ending: 'destroyed' }
        ]
      }
    ],
    endings: [
      { id: 'lions', title: 'The Lions on the Beach',
        text: 'You lost the fish and kept everything else: your courage, your craft, and the boy’s love. You fought every shark, never cursed your luck, and the old dream comes back to you.',
        book: 'This is the novella’s last line: “The old man was dreaming about the lions.” The lions stand for youth, strength and peace. Their return suggests that Santiago’s spirit has survived the loss of his greatest catch.' },
      { id: 'destroyed', title: 'Destroyed but Not Defeated',
        text: 'The sharks took the fish, and the sea took most of your strength. But you came home, and the village saw the skeleton. Manolin will fish with you again.',
        book: 'In the novella Santiago loses everything material but nothing essential. Hemingway’s “code hero” is judged by how he endures, not by what he keeps.' },
      { id: 'salao', title: 'Salao',
        text: 'You cut the line and kept yourself safe. There will be other days, but not this fish, and not this story.',
        book: 'Santiago never lets go. Holding on, even when holding on costs him everything, is the whole point of the book. Pride takes him out too far, but endurance is what makes him a hero.' },
      { id: 'lost', title: 'The Fish That Got Away',
        text: 'The line snapped on the third day. Like Santiago on his eighty-four empty days, you will simply have to go out again tomorrow.',
        book: 'In the novella Santiago lands the marlin on the third day, and only then does the real test begin: the sharks. Reread the third day and try again.' }
    ]
  }
};
