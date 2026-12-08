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
    almostThere: string;
    reviewPattern: string;
    anotherWay: string;
    smallFix: string;
    accentLabel: string;
    naturalPhrasing: string;
    typePlaceholder: string;
    correct: string;
    wrong: string;
    notQuite: string;
    watchAccent: string;
    watchSpelling: string;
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
      bothGrewToday: (names: string) => string;
      oneGrewToday: (speciesName: string) => string;
      bloomedHeadline: (names: string) => string;
      bloomedAndGrewHeadline: (grewName: string, bloomedName: string) => string;
      reachedStage: (name: string, stage: string) => string;
      bloomSub: string;
      bloomSteadySub: (steadyName: string, bloomedName: string) => string;
      dualBloomSub: string;
      dayCompleteSub: string;
      dayCompleteSingleSub: string;
      bothGrewSub: string;
      oneGrewSub: (speciesName: string) => string;
      step1Jp: string;
      step2Fr: string;
      chooseJpSeed: string;
      chooseFrSeed: string;
      nextJpSeed: string;
      nextFrSeed: string;
      plant: string;
      change: string;
      keepStudying: string;
    };
  };
  desk: {
    read: string;
    watch: string;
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
    vocabPrep: string;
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
    autoPlayAudio: string;
    autoPlayAudioDesc: string;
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
    tripBanner: "Trip / Pause mode is active. Reviews are frozen with zero backlog penalty.",
    resume: "Resume",
  },
  exerciseTypes: {
    vocab: "Vocab",
    kanji_read: "Kanji read",
    nuance: "Nuance",
    reading: "Reading",
    kanji: "Kanji write",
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
    aiInviteOnly: "AI (Invite-only)",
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
    askPlaceholder: "Ask nook anything...",
    thinking: "Thinking...",
    natural: "Natural",
    almostThere: "Almost there",
    reviewPattern: "Needs adjustment",
    anotherWay: "Alternative",
    smallFix: "Small fix",
    accentLabel: "Accent",
    naturalPhrasing: "Correct version",
    typePlaceholder: "type...",
    correct: "Correct",
    wrong: "Wrong",
    notQuite: "Not quite",
    watchAccent: "Watch the accent",
    watchSpelling: "Watch the spelling",
    expected: "Expected",
    allCaughtUpTitle: "You’re all caught up",
    allCaughtUpSub: "Nothing due right now. Rest your eyes, or visit Desk for a quiet read.",
    nextReviewLabel: "Next review",
    welcomeTitle: "Welcome to nook",
    welcomeBody:
      "Check off the lessons you’ve already studied in Lessons. Your daily Study stream and Garden start from there.",
    openLessons: "Choose your lessons",
    studyAllUnlocked: "Return to full stream",
    emptyQuickBody: "No quick cards due right now. Toggle Quick only off for typed and kanji writing exercises.",
    turnOffQuickOnly: "Turn off Quick only",
    celebration: {
      fullBloom: "Full Bloom",
      dayComplete: "Day complete",
      tendedToday: "You tended your garden today",
      bothGrewToday: (names) => `Your ${names} grew today`,
      oneGrewToday: (speciesName) => `Your ${speciesName} grew today`,
      bloomedHeadline: (names) => `Your ${names} bloomed`,
      bloomedAndGrewHeadline: (grewName, bloomedName) =>
        `Your ${grewName} grew and your ${bloomedName} bloomed`,
      reachedStage: (name, stage) => `Your ${name} reached ${stage}`,
      bloomSub: "Added to your greenhouse. Plant a fresh seed whenever you’re ready.",
      bloomSteadySub: (steadyName, bloomedName) =>
        `Your ${steadyName} is growing steadily, and your ${bloomedName} is now in your greenhouse.`,
      dualBloomSub: "Added to your greenhouse. Plant fresh seeds whenever you’re ready.",
      dayCompleteSub: "You hit today’s goal. Here’s how your plants look today:",
      dayCompleteSingleSub: "You hit today’s goal. Here’s how your plant looks today:",
      bothGrewSub: "You hit today’s goal and both reached a new stage.",
      oneGrewSub: (speciesName) =>
        `You hit today’s goal and your ${speciesName} reached a new stage.`,
      step1Jp: "Step 1 of 2: Choose your next Japanese seed",
      step2Fr: "Step 2 of 2: Choose your next French seed",
      chooseJpSeed: "Choose your next Japanese seed to plant",
      chooseFrSeed: "Choose your next French seed to plant",
      nextJpSeed: "Next Japanese seed",
      nextFrSeed: "Next French seed",
      plant: "Plant",
      change: "Change",
      keepStudying: "Keep studying",
    },
  },
  desk: {
    read: "Read",
    watch: "Watch",
    essays: "Essays",
    chat: "Chat",
    toRead: "Read",
    readDone: "Completed",
    shelfSubtitle: "Mini-books and Short reads",
    readBadge: "Read ✓",
    miniBook: "Mini-book",
    shortRead: "Short",
    emptyReadShelf: "Stories and mini-books you finish will rest quietly here.",
    emptyUnreadShelf: "You’ve read everything on this shelf. Revisit any favorite under Completed.",
    backToShelf: "Back to shelf",
    smartFurigana: "Smart furigana",
    allFurigana: "All furigana",
    showTranslation: "Show English",
    hideTranslation: "Hide English",
    translationButton: "English",
    keyWords: "Glossary",
    prevChapter: "Previous chapter",
    nextChapter: "Next chapter",
    moveBackToUnread: "Move back to Read",
    finishMiniBook: "Finish mini-book",
    markAsRead: "Mark as read",
    write: "Write",
    archive: "Completed",
    anotherPrompt: "Another prompt",
    tryWeavingIn: "Try weaving in:",
    weakSpotNudges: "Optional weak-spot nudges:",
    draftSaved: "Draft saved",
    characters: "characters",
    words: "words",
    submitAndGrade: "Submit and grade",
    grading: "Grading...",
    waitingCredit: "Waiting for next weekly credit",
    aiGradingInviteOnly: "AI grading is invite-only",
    noArchivedEssays: "No completed essays yet for this language filter.",
    creditReady: (n) => `${n} ${n === 1 ? "credit" : "credits"} ready`,
    nextCreditDays: (days) => `Next unlocks in ${days} ${days === 1 ? "day" : "days"}`,
    practice: "Chat",
    noArchivedChats: "No completed chats yet for this language filter.",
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
    weakSpotsEmpty: "No weak spots right now.",
    vocabPrep: "Vocab",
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
    tendingNow: "Potting bench",
    didYouKnow: "Did you know?",
    greenhouseTitle: "Greenhouse",
    greenhouseEmpty: "Your first bloom will settle in here once your plant reaches full bloom or you complete a lesson, essay, chat week, or mini-book.",
    recentBlooms: "Recent blooms",
    wateringLabel: "Watering next stage",
    fullBloomLabel: "Ready to bloom",
    japaneseFlora: "Japanese flora",
    frenchFlora: "French flora",
  },
  settings: {
    title: "Settings",
    subtitle: "",
    interfaceLanguage: "Language",
    interfaceLanguageDesc: "",
    englishOption: "EN",
    portugueseOption: "BR",
    preferencesTitle: "Preferences",
    showAllLang: "Show “All” filter",
    showAllLangDesc: "",
    autoGuidedKanji: "Auto-guided kanji strokes",
    autoGuidedKanjiDesc: "",
    autoPlayAudio: "Play audio by default on card reveal",
    autoPlayAudioDesc: "",
    tripMode: "Trip mode",
    tripModeDesc: "",
    tripActive: "Paused",
    pauseReviews: "Pause",
    resumeReviews: "Resume",
    cloudSync: "Cloud sync",
    localMode: "Local mode",
    synced: "Synced",
    syncing: "Syncing...",
    offline: "Offline",
    syncIssue: "Sync issue",
    syncNow: "Refresh",
    signOut: "Sign out",
    docsSyncTitle: "Google Docs",
    docsSyncDesc: "",
    syncDocsBtn: "Sync",
    checkingDocs: "Checking...",
    backupTitle: "Backup",
    backupDesc: "",
    downloadBackup: "Export",
    restoreBackup: "Restore",
  },
  about: {
    title: "About",
    subtitle: "Japanese and French spaced repetition, with zero streaks and zero guilt.",
    exerciseTypesHeading: "Exercise types",
    includedInQuick: "Quick only",
    fullSession: "Full session",
    sprintAndMaintenanceTitle: "Sprint and Maintenance",
    sprintAndMaintenanceBody:
      "Active lessons graduate to FSRS Maintenance after 4× Right. Older units trickle in quietly.",
    weakSpotsTitle: "Weak spots",
    weakSpotsBody:
      "Cards you keep missing in Maintenance gather at the top of Lessons for calm extra practice.",
    deskTitle: "Desk",
    deskBadge: "Read offline, Essays and Chat AI",
    deskBody:
      "Graded Short Reads and Mini-Books with comprehension checks offline, plus weekly Essays and voice Chat with AI.",
    livingGardenTitle: "Garden",
    livingGardenBody:
      "Daily study grows your JP and FR plants (6 to 12 days to Full Bloom). Plants never wilt.",
    livingGardenEffortNote:
      "300 pts/day from cards (5 pts quick, 10 pts full). First Read and first Video of the day each add +150 pts outside the daily cap (600 pts per stage).",
    togglesTitle: "Study filters",
    togglesBody:
      "Quick only skips typed and kanji writing cards. Toggle Can speak or Can listen anytime.",
    tripTitle: "Trip mode",
    tripBody:
      "Pause in Settings to shift all FSRS due dates cleanly forward.",
  },
};
