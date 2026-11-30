import type { ExerciseType } from "@/types/nook";

export interface Messages {
  nav: {
    study: string;
    lessons: string;
    desk: string;
    garden: string;
    all: string;
    about: string;
    settings: string;
    toggleTheme: string;
    paused: string;
    tripBanner: string;
    resume: string;
  };
  exerciseTypes: Record<ExerciseType, string>;
  common: {
    listen: string;
    playSlowly: string;
    stop: string;
    stopSlow: string;
    back: string;
    hide: string;
    show: string;
    close: string;
    ask: string;
    send: string;
    asking: string;
    retry: string;
    checking: string;
    continue: string;
    reveal: string;
    check: string;
    wrong: string;
    right: string;
    undo: string;
    clear: string;
    japanese: string;
    french: string;
    japaneseShort: string;
    frenchShort: string;
    aiInviteOnly: string;
    worksWithoutAi: string;
  };
  study: {
    quickOnly: string;
    canSpeak: string;
    canListen: string;
    focusing: string;
    exitFocus: string;
    markedWrong: string;
    markedRight: string;
    peekContext: string;
    hideContext: string;
    askNookTitle: string;
    askPlaceholder: string;
    thinking: string;
    natural: string;
    reviewPattern: string;
    typePlaceholder: string;
    correct: string;
    notQuite: string;
    watchAccent: string;
    expected: string;
    allCaughtUpTitle: string;
    allCaughtUpSub: string;
    nextReviewLabel: string;
    welcomeTitle: string;
    welcomeBody: string;
    openLessons: string;
    studyAllUnlocked: string;
    emptyQuickBody: string;
    turnOffQuickOnly: string;
    celebration: {
      fullBloom: string;
      dayComplete: string;
      tendedToday: string;
      bloomedHeadline: (names: string) => string;
      reachedStage: (name: string, stage: string) => string;
      bloomSub: string;
      dayCompleteSub: string;
      step1Jp: string;
      step2Fr: string;
      chooseJpSeed: string;
      chooseFrSeed: string;
      change: string;
      keepStudying: string;
    };
  };
  desk: {
    read: string;
    essays: string;
    chat: string;
    toRead: string;
    readDone: string;
    shelfSubtitle: string;
    readBadge: string;
    miniBook: string;
    shortRead: string;
    emptyReadShelf: string;
    emptyUnreadShelf: string;
    backToShelf: string;
    smartFurigana: string;
    allFurigana: string;
    showTranslation: string;
    hideTranslation: string;
    translationButton: string;
    keyWords: string;
    prevChapter: string;
    nextChapter: string;
    moveBackToUnread: string;
    finishMiniBook: string;
    markAsRead: string;
    write: string;
    archive: string;
    anotherPrompt: string;
    tryWeavingIn: string;
    weakSpotNudges: string;
    draftSaved: string;
    characters: string;
    words: string;
    submitAndGrade: string;
    grading: string;
    waitingCredit: string;
    aiGradingInviteOnly: string;
    noArchivedEssays: string;
    creditReady: (n: number) => string;
    nextCreditDays: (days: number) => string;
    practice: string;
    noArchivedChats: string;
    thisWeek: (n: number, goal: number) => string;
    pickTopic: string;
    refreshTopics: string;
    stretchTag: string;
    customTopicPlaceholder: string;
    start: string;
  };
  lessons: {
    title: string;
    weakSpots: string;
    weakSpotsEmpty: string;
    sprint: string;
    maintenance: string;
    locked: string;
    studied: string;
    active: string;
    recap: string;
    practiceLesson: string;
    backToLessons: string;
    backToEssays: string;
    backToRecap: string;
    quickDrill: string;
    grammarPoints: string;
    vocabulary: string;
    kanji: string;
    all: string;
    grammar: string;
    shuffle: string;
    practiceComplete: string;
    practiceAgain: string;
  };
  garden: {
    tendingNow: string;
    didYouKnow: string;
    greenhouseTitle: string;
    greenhouseEmpty: string;
    recentBlooms: string;
    wateringLabel: string;
    fullBloomLabel: string;
    japaneseFlora: string;
    frenchFlora: string;
  };
  settings: {
    title: string;
    subtitle: string;
    interfaceLanguage: string;
    interfaceLanguageDesc: string;
    englishOption: string;
    portugueseOption: string;
    preferencesTitle: string;
    showAllLang: string;
    showAllLangDesc: string;
    autoGuidedKanji: string;
    autoGuidedKanjiDesc: string;
    tripMode: string;
    tripModeDesc: string;
    tripActive: string;
    pauseReviews: string;
    resumeReviews: string;
    cloudSync: string;
    localMode: string;
    synced: string;
    syncing: string;
    offline: string;
    syncIssue: string;
    syncNow: string;
    signOut: string;
    docsSyncTitle: string;
    docsSyncDesc: string;
    syncDocsBtn: string;
    checkingDocs: string;
    backupTitle: string;
    backupDesc: string;
    downloadBackup: string;
    restoreBackup: string;
  };
  about: {
    title: string;
    subtitle: string;
    exerciseTypesHeading: string;
    includedInQuick: string;
    fullSession: string;
    sprintAndMaintenanceTitle: string;
    sprintAndMaintenanceBody: string;
    weakSpotsTitle: string;
    weakSpotsBody: string;
    deskTitle: string;
    deskBadge: string;
    deskBody: string;
    livingGardenTitle: string;
    livingGardenBody: string;
    livingGardenEffortNote: string;
    togglesTitle: string;
    togglesBody: string;
    tripTitle: string;
    tripBody: string;
  };
}

export const EN_MESSAGES: Messages = {
  nav: {
    study: "Study",
    lessons: "Lessons",
    desk: "Desk",
    garden: "Garden",
    all: "All",
    about: "About nook",
    settings: "Settings",
    toggleTheme: "Toggle Dark / Light mode",
    paused: "Paused",
    tripBanner: "Trip / Pause mode is active — reviews are frozen with zero backlog penalty.",
    resume: "Resume",
  },
  exerciseTypes: {
    vocab: "Vocab",
    nuance: "Nuance",
    reading: "Reading",
    kanji: "Kanji",
    cloze: "Cloze",
    transform: "Transform",
    produce: "Produce",
    speak: "Speak",
    listen: "Listen",
  },
  common: {
    listen: "Listen",
    playSlowly: "Play slowly",
    stop: "Stop",
    stopSlow: "Stop slow",
    back: "Back",
    hide: "Hide",
    show: "Show",
    close: "Close",
    ask: "Ask",
    send: "Send",
    asking: "Asking...",
    retry: "Retry",
    checking: "Checking...",
    continue: "Continue",
    reveal: "Reveal",
    check: "Check",
    wrong: "Wrong",
    right: "Right",
    undo: "Undo",
    clear: "Clear",
    japanese: "Japanese",
    french: "French",
    japaneseShort: "JP",
    frenchShort: "FR",
    aiInviteOnly: "AI · Invite-only",
    worksWithoutAi: "Works without AI",
  },
  study: {
    quickOnly: "Quick only",
    canSpeak: "Can speak",
    canListen: "Can listen",
    focusing: "Focusing",
    exitFocus: "Back to stream",
    markedWrong: "Marked Wrong",
    markedRight: "Marked Right",
    peekContext: "Show context",
    hideContext: "Hide context",
    askNookTitle: "Ask nook",
    askPlaceholder: "Ask anything about this card (e.g. nuance, grammar, particles)...",
    thinking: "Thinking...",
    natural: "Natural",
    reviewPattern: "Review pattern",
    typePlaceholder: "type...",
    correct: "Correct",
    notQuite: "Not quite",
    watchAccent: "Watch the accent",
    expected: "Expected",
    allCaughtUpTitle: "You’re all caught up",
    allCaughtUpSub: "Nothing due right now. Rest your eyes, or visit Desk for a quiet read.",
    nextReviewLabel: "Next review",
    welcomeTitle: "Welcome to nook",
    welcomeBody:
      "Check off the lessons you’ve already studied in Lessons — your daily Study stream and Garden start from there.",
    openLessons: "Choose your lessons",
    studyAllUnlocked: "Return to full stream",
    emptyQuickBody: "No quick cards due right now — toggle Quick only off for typed exercises.",
    turnOffQuickOnly: "Turn off Quick only",
    celebration: {
      fullBloom: "Full Bloom",
      dayComplete: "Day complete",
      tendedToday: "You tended your garden today",
      bloomedHeadline: (names) => `Your ${names} bloomed`,
      reachedStage: (name, stage) => `Your ${name} reached ${stage}`,
      bloomSub: "Added to your greenhouse. Plant a fresh seed whenever you’re ready.",
      dayCompleteSub: "You hit today’s goal. Your garden is tended for today.",
      step1Jp: "Step 1 of 2 · Choose your next Japanese seed",
      step2Fr: "Step 2 of 2 · Choose your next French seed",
      chooseJpSeed: "Choose your next Japanese seed to plant",
      chooseFrSeed: "Choose your next French seed to plant",
      change: "Change",
      keepStudying: "Keep studying",
    },
  },
  desk: {
    read: "Read",
    essays: "Essays",
    chat: "Chat",
    toRead: "To read",
    readDone: "Read",
    shelfSubtitle: "Mini-books & Short reads",
    readBadge: "Read ✓",
    miniBook: "Mini-book",
    shortRead: "Short",
    emptyReadShelf: "Stories and mini-books you finish will rest quietly here.",
    emptyUnreadShelf: "You’ve read everything on this shelf — revisit any favorite under Read.",
    backToShelf: "Back to shelf",
    smartFurigana: "Smart furigana",
    allFurigana: "All furigana",
    showTranslation: "Show English",
    hideTranslation: "Hide English",
    translationButton: "English",
    keyWords: "Key words",
    prevChapter: "Previous chapter",
    nextChapter: "Next chapter",
    moveBackToUnread: "Move back to To read",
    finishMiniBook: "Finish mini-book",
    markAsRead: "Mark as read",
    write: "Write",
    archive: "Archive",
    anotherPrompt: "Another prompt",
    tryWeavingIn: "Try weaving in:",
    weakSpotNudges: "Optional weak-spot nudges:",
    draftSaved: "Draft saved",
    characters: "characters",
    words: "words",
    submitAndGrade: "Submit & grade",
    grading: "Grading...",
    waitingCredit: "Waiting for next weekly credit",
    aiGradingInviteOnly: "AI grading is invite-only",
    noArchivedEssays: "No archived essays yet for this language filter.",
    creditReady: (n) => `${n} ${n === 1 ? "credit" : "credits"} ready`,
    nextCreditDays: (days) => `Next unlocks in ${days} ${days === 1 ? "day" : "days"}`,
    practice: "Practice",
    noArchivedChats: "No archived chats yet for this language filter.",
    thisWeek: (n, goal) =>
      n > goal ? `${n} this week ✓` : n === goal ? `${n} of ${goal} this week ✓` : `${n} of ${goal} this week`,
    pickTopic: "Pick a topic to talk through",
    refreshTopics: "Refresh topics",
    stretchTag: "Stretch",
    customTopicPlaceholder: "Or type any topic you’d like to chat about...",
    start: "Start",
  },
  lessons: {
    title: "Lessons",
    weakSpots: "Weak spots",
    weakSpotsEmpty: "No weak spots right now — anything you miss twice gathers quietly here.",
    sprint: "Sprint",
    maintenance: "Maintenance",
    locked: "Locked",
    studied: "Studied",
    active: "Active",
    recap: "Recap",
    practiceLesson: "Practice this lesson",
    backToLessons: "Lessons",
    backToEssays: "Back to Essays",
    backToRecap: "Back to recap",
    quickDrill: "Quick drill",
    grammarPoints: "Grammar points",
    vocabulary: "Vocabulary",
    kanji: "Kanji",
    all: "All",
    grammar: "Grammar",
    shuffle: "Shuffle",
    practiceComplete: "Lesson practice complete",
    practiceAgain: "Practice again",
  },
  garden: {
    tendingNow: "Tending now",
    didYouKnow: "Did you know?",
    greenhouseTitle: "Greenhouse",
    greenhouseEmpty: "Your first bloom will settle in here once your plant reaches Full Bloom or you complete a lesson, essay, chat week, or mini-book.",
    recentBlooms: "Recent blooms",
    wateringLabel: "Watering next stage",
    fullBloomLabel: "Ready to bloom",
    japaneseFlora: "Japanese flora",
    frenchFlora: "French flora",
  },
  settings: {
    title: "Settings",
    subtitle: "Calm defaults that stay out of your way.",
    interfaceLanguage: "Interface & explanations language",
    interfaceLanguageDesc:
      "Switches app copy, AI feedback, Lesson Recaps, Graded Reading translations, and study card glosses directly between English and Brazilian Portuguese (JP→PT & FR→PT).",
    englishOption: "English",
    portugueseOption: "Português",
    preferencesTitle: "Study preferences",
    showAllLang: "Show “All” language filter",
    showAllLangDesc: "Interleave Japanese and French in one calm Study stream.",
    autoGuidedKanji: "Auto-guided kanji strokes",
    autoGuidedKanjiDesc: "Show subtle stroke order guides automatically on Kanji writing cards.",
    tripMode: "Pause / Trip mode",
    tripModeDesc: "Freeze all FSRS intervals while you’re away and shift them cleanly forward when you return.",
    tripActive: "Paused",
    pauseReviews: "Pause reviews",
    resumeReviews: "Resume reviews",
    cloudSync: "Multi-device cloud sync",
    localMode: "Local mode",
    synced: "Synced",
    syncing: "Syncing...",
    offline: "Offline",
    syncIssue: "Sync issue",
    syncNow: "Sync now",
    signOut: "Sign out",
    docsSyncTitle: "Google Docs class notes",
    docsSyncDesc: "Pull new vocabulary and grammar notes from your linked Google Docs.",
    syncDocsBtn: "Check Docs now",
    checkingDocs: "Checking...",
    backupTitle: "Local backup & restore",
    backupDesc: "Export a snapshot of your reviews, lessons, garden, and essays, or restore from a JSON file.",
    downloadBackup: "Download backup",
    restoreBackup: "Restore from file",
  },
  about: {
    title: "About nook",
    subtitle: "A calm, clutter-free space to review Japanese and French at your own pace.",
    exerciseTypesHeading: "Exercise types",
    includedInQuick: "Included in Quick only",
    fullSession: "Full session",
    sprintAndMaintenanceTitle: "Sprint and Maintenance",
    sprintAndMaintenanceBody:
      "Active lessons sit in Sprint until every item reaches 4× Right, then automatically graduate to calm FSRS Maintenance. Older completed lessons trickle in reverse-chronologically and jump 30+ days out on first-sight Right.",
    weakSpotsTitle: "Weak spots",
    weakSpotsBody:
      "Cards you miss twice or more gather quietly at the top of Lessons so you can revisit tricky grammar or kanji intentionally whenever you want.",
    deskTitle: "Desk: Read, Essays, and Chat",
    deskBadge: "Read works offline · Essays & Chat AI",
    deskBody:
      "Desk gathers longer immersion in one calm tab: graded Short Reads and Tadoku-style Mini-Books with smart furigana and audio (no AI needed), weekly Essays (1 shared credit/week across JP and FR), and voice-first Chat with automatic topic mixes and calm end-of-chat feedback.",
    livingGardenTitle: "Living garden",
    livingGardenBody:
      "Study cards water the matching language’s active plant (JP cards water your Japanese plant and FR cards water your French plant; 6 full days of effort from Seed to Full Bloom, capped at 1 daily goal/day). Graduating lessons, finishing weekly essays, completing 2 full chats in a week, and finishing a Mini-Book (Wisteria for JP, Rose for FR) also add botanical specimens. Every species in your Greenhouse evolves at 3, 6, and 12 of a kind.",
    livingGardenEffortNote:
      "Daily goal: 220 effort pts (5 pts for Vocab, Nuance, Reading, Listen · 10 pts for Kanji, Cloze, Transform, Produce, Speak · +110 pts / ½ stage for your first Short Read of the day).",
    togglesTitle: "Quick only, Can speak, and Can listen",
    togglesBody:
      "Toggle Quick only on the Study page when you’re on the go (keeps Vocab, Nuance, Reading, Listen, Speak, and Kanji; pauses longer typed exercises). Uncheck Can speak or Can listen whenever you’re studying somewhere quiet.",
    tripTitle: "Pause / Trip mode",
    tripBody:
      "Heading out of town? Flip Pause / Trip mode in Settings and all FSRS review timestamps shift cleanly forward when you return.",
  },
};
