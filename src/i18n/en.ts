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
  };
  exerciseTypes: Record<ExerciseType, string>;
  common: {
    listen: string;
    playSlowly: string;
    stop: string;
    hide: string;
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
    aiInviteOnly: string;
  };
  study: {
    askNookTitle: string;
    askPlaceholder: string;
    thinking: string;
    anotherWay: string;
    typePlaceholder: string;
    correct: string;
    wrong: string;
    expected: string;
    allCaughtUpTitle: string;
    welcomeTitle: string;
    studyAllUnlocked: string;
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
      newStage: string;
      stageGrowthSingleSub: string;
      stageGrowthBothSub: string;
      plantedToday: (gender?: "f" | "m") => string;
      grewAndPlantedHeadline: (
        grewName: string,
        plantedName: string,
        plantedGender?: "f" | "m"
      ) => string;
      grewAndPlantedSub: (grewName: string) => string;
      bothPlantedToday: (names: string, hasMasculine?: boolean) => string;
      bothPlantedSub: string;
      onePlantedToday: (speciesName: string, gender?: "f" | "m") => string;
      onePlantedWithSteadySub: (steadyName: string) => string;
      onePlantedSingleSub: string;
      nextJpSeed: string;
      nextFrSeed: string;
      plant: string;
    };
  };
  desk: {
    read: string;
    watch: string;
    essays: string;
    chat: string;
    readBadge: string;
    miniBook: string;
    shortRead: string;
    emptyReadShelf: string;
    emptyUnreadShelf: string;
    backToShelf: string;
    prevChapter: string;
    nextChapter: string;
    moveBackToUnread: string;
    markAsRead: string;
    write: string;
    archive: string;
    anotherPrompt: string;
    tryWeavingIn: string;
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
    noArchivedChats: string;
    pickTopic: string;
    refreshTopics: string;
    stretchTag: string;
    customTopicPlaceholder: string;
    start: string;
  };
  lessons: {
    weakSpots: string;
    weakSpotsEmpty: string;
    vocabPrep: string;
    sprint: string;
    recap: string;
    practiceLesson: string;
    backToLessons: string;
    backToEssays: string;
    all: string;
    grammar: string;
    shuffle: string;
    practiceAgain: string;
    searchPlaceholder: string;
    searchAriaLabel: string;
    searchClear: string;
    searchEmpty: string;
  };
  garden: {
    tendingNow: string;
    didYouKnow: string;
    greenhouseTitle: string;
    greenhouseEmpty: string;
  };
  settings: {
    title: string;
    interfaceLanguage: string;
    englishOption: string;
    portugueseOption: string;
    showAllLang: string;
    autoGuidedKanji: string;
    autoPlayAudio: string;
    pauseStudyTime: string;
    pauseStudyTimeHint: string;
    studyTimePausedHint: string;
    tripMode: string;
    tripActive: string;
    pauseReviews: string;
    resumeReviews: string;
    cloudSync: string;
    localMode: string;
    synced: string;
    syncing: string;
    offline: string;
    syncIssue: string;
    signOut: string;
    docsSyncTitle: string;
    syncDocsBtn: string;
    checkingDocs: string;
    backupTitle: string;
    downloadBackup: string;
    restoreBackup: string;
  };
  about: {
    title: string;
    exerciseTypesHeading: string;
    includedInQuick: string;
    fullSession: string;
    livingGardenTitle: string;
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
  },
  exerciseTypes: {
    vocab: "Vocab",
    kanji_read: "Read",
    nuance: "Nuance",
    reading: "Reading",
    kanji: "Write",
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
    hide: "Hide",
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
    aiInviteOnly: "AI (Invite-only)",
  },
  study: {
    askNookTitle: "Ask nook",
    askPlaceholder: "Ask nook anything...",
    thinking: "Thinking...",
    anotherWay: "Alternative",
    typePlaceholder: "type...",
    correct: "Correct",
    wrong: "Wrong",
    expected: "Expected",
    allCaughtUpTitle: "You’re all caught up",
    welcomeTitle: "Welcome to nook",
    studyAllUnlocked: "Return to full stream",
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
      newStage: "New stage",
      stageGrowthSingleSub:
        "Steady practice is paying off, one step closer to Full Bloom.",
      stageGrowthBothSub:
        "Steady practice is paying off, both are one step closer to Full Bloom.",
      plantedToday: () => "Planted today",
      grewAndPlantedHeadline: (grewName, plantedName) =>
        `${grewName} grew and ${plantedName} was planted`,
      grewAndPlantedSub: (grewName) =>
        `You hit today’s goal — your ${grewName} reached a new stage and your fresh seed is in the soil.`,
      bothPlantedToday: (names) => `${names} were planted today`,
      bothPlantedSub:
        "You hit today’s goal and both fresh seeds are now tucked in the soil.",
      onePlantedToday: (speciesName) => `Your ${speciesName} was planted today`,
      onePlantedWithSteadySub: (steadyName) =>
        `You hit today’s goal and started a fresh seed alongside your ${steadyName}.`,
      onePlantedSingleSub:
        "You hit today’s goal and your fresh seed is now in the soil.",
      nextJpSeed: "Next Japanese seed",
      nextFrSeed: "Next French seed",
      plant: "Plant",
    },
  },
  desk: {
    read: "Read",
    watch: "Watch",
    essays: "Write",
    chat: "Speak",
    readBadge: "Read ✓",
    miniBook: "Mini-book",
    shortRead: "Short",
    emptyReadShelf: "Stories and mini-books you finish will rest quietly here.",
    emptyUnreadShelf: "You’ve read everything on this shelf. Revisit any favorite under Completed.",
    backToShelf: "Back to shelf",
    prevChapter: "Previous chapter",
    nextChapter: "Next chapter",
    moveBackToUnread: "Move back to Read",
    markAsRead: "Mark as read",
    write: "Write",
    archive: "Completed",
    anotherPrompt: "Another prompt",
    tryWeavingIn: "Try weaving in:",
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
    noArchivedChats: "No completed speaking sessions yet for this language filter.",
    pickTopic: "Pick a topic to talk through",
    refreshTopics: "Refresh topics",
    stretchTag: "Stretch",
    customTopicPlaceholder: "Or type any topic you’d like to chat about...",
    start: "Start",
  },
  lessons: {
    weakSpots: "Weak spots",
    weakSpotsEmpty: "No weak spots right now.",
    vocabPrep: "Vocab",
    sprint: "Sprint",
    recap: "Recap",
    practiceLesson: "Practice this lesson",
    backToLessons: "Lessons",
    backToEssays: "Back to Essays",
    all: "All",
    grammar: "Grammar",
    shuffle: "Shuffle",
    practiceAgain: "Practice again",
    searchPlaceholder: "Search lessons, grammar, or kanji...",
    searchAriaLabel: "Search lessons",
    searchClear: "Clear search",
    searchEmpty: "No matching lessons found.",
  },
  garden: {
    tendingNow: "Potting bench",
    didYouKnow: "Did you know?",
    greenhouseTitle: "Greenhouse",
    greenhouseEmpty: "Your greenhouse will fill in here once you earn your first plant.",
  },
  settings: {
    title: "Settings",
    interfaceLanguage: "App language",
    englishOption: "EN",
    portugueseOption: "BR",
    showAllLang: "Show “All” language filter",
    autoGuidedKanji: "Auto-guided kanji strokes on miss",
    autoPlayAudio: "Play audio by default on card reveal",
    pauseStudyTime: "Pause study time counting",
    pauseStudyTimeHint:
      "Stops counting study time on this device until you turn it back on.",
    studyTimePausedHint: "Study time is paused on this device. Turn it off to count time again.",
    tripMode: "Trip mode",
    tripActive: "Paused",
    pauseReviews: "Pause",
    resumeReviews: "Resume",
    cloudSync: "Account",
    localMode: "Local mode",
    synced: "Synced",
    syncing: "Syncing...",
    offline: "Offline",
    syncIssue: "Sync issue",
    signOut: "Sign out",
    docsSyncTitle: "Google Docs",
    syncDocsBtn: "Sync",
    checkingDocs: "Checking...",
    backupTitle: "Backup",
    downloadBackup: "Export",
    restoreBackup: "Restore",
  },
  about: {
    title: "About",
    exerciseTypesHeading: "Exercise types",
    includedInQuick: "Recall",
    fullSession: "Production",
    livingGardenTitle: "Garden",
  },
};
