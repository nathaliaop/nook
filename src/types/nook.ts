import type { Card } from "ts-fsrs";

export type Language = "JP" | "FR";
export type LanguageFilter = "ALL" | Language;
export type Track = "mnn" | "bkb" | "kana" | "defi" | "docs";
export type UnitStatus = "locked" | "vocab_prep" | "sprint" | "maintenance";

export type ExerciseType =
  | "vocab"
  | "kanji_read"
  | "nuance"
  | "reading"
  | "kanji"
  | "cloze"
  | "transform"
  | "produce"
  | "speak"
  | "listen";

export interface CurriculumUnit {
  id: string;
  track: Track;
  language: Language;
  sortOrder: number;
  code: string;
  title: string;
  hiddenInV1?: boolean;
}

export interface VocabPayload {
  word: string;
  reading: string;
  /** Optional per-kanji inline ruby breakdown (e.g. "天[てん]気[き]") for Kanji read cards */
  kanjiRuby?: string;
  meaning: string;
  /** Optional short target-language collocation cue shown below the headword to disambiguate homonyms/polysemy */
  contextCue?: string;
  contextSentence: string;
  exampleSentence: string;
  exampleEnglish: string;
  askHint?: string;
}

export interface NuanceOption {
  text: string;
  correct: boolean;
  explanation: string;
}

export interface NuanceVariant {
  prompt: string;
  options: NuanceOption[];
  askHint?: string;
}

export interface NuancePayload {
  prompt: string;
  options: NuanceOption[];
  askHint?: string;
  /** Optional additional curated variants; full rotation pool is [primary, ...variants]. */
  variants?: NuanceVariant[];
}

export interface ReadingSegment {
  text?: string;
  kanji?: string;
  furigana?: string;
}

export interface ReadingPayload {
  instruction: string;
  segments: ReadingSegment[];
  translation: string;
  unlockedKanji: string[];
  askHint?: string;
}

export interface KanjiPayload {
  promptKana: string;     // e.g. "[と]める"
  promptMeaning: string;  // e.g. "to stop"
  targetKanji: string;    // e.g. "止"
  fullWord: string;       // e.g. "止める"
  strokeCount: number;
  askHint?: string;
}

export interface ClozeVariant {
  cue: string;
  before: string;
  baseVerb: string;
  after: string;
  acceptedAnswers: string[];
  answerDisplay: string;
  explanation: string;
  askHint?: string;
}

export interface ClozePayload {
  cue: string;
  before: string;
  baseVerb: string;
  after: string;
  acceptedAnswers: string[];
  answerDisplay: string;
  explanation: string;
  askHint?: string;
  /** Optional additional curated variants; full rotation pool is [primary, ...variants]. */
  variants?: ClozeVariant[];
}

export interface TransformVariant {
  cue: string;
  sourceSentence: string;
  placeholder: string;
  sampleAnswer: string;
  requiredKeywords: string[];
  explanation: string;
  askHint?: string;
}

export interface TransformPayload {
  cue: string;
  sourceSentence: string;
  placeholder: string;
  sampleAnswer: string;
  requiredKeywords: string[];
  explanation: string;
  askHint?: string;
  /** Optional additional curated variants; full rotation pool is [primary, ...variants]. */
  variants?: TransformVariant[];
}

export interface ProduceVariant {
  cue: string;
  patternHint: string;
  placeholder: string;
  sampleAnswer: string;
  requiredKeywords: string[];
  explanation: string;
  askHint?: string;
}

export interface ProducePayload {
  cue: string;
  patternHint: string;
  placeholder: string;
  sampleAnswer: string;
  requiredKeywords: string[];
  explanation: string;
  askHint?: string;
  /** Optional additional curated variants; full rotation pool is [primary, ...variants]. */
  variants?: ProduceVariant[];
}

export interface SpeakPayload {
  cue: string;
  targetText: string;
  readingHint?: string;
  englishGloss: string;
  acceptedKeywords: string[];
  askHint?: string;
}

export interface ListenClipVariant {
  audioText: string;
  question: string;
  correctAnswer: string;
  distractors: string[];
  transcript: string;
  english: string;
  note?: string;
}

export interface ListenPayload {
  variants: ListenClipVariant[];
  askHint?: string;
}

export type StudyItemPayload =
  | VocabPayload
  | NuancePayload
  | ReadingPayload
  | KanjiPayload
  | ClozePayload
  | TransformPayload
  | ProducePayload
  | SpeakPayload
  | ListenPayload;

export interface KoreaderCardMeta {
  /** Original canonical BCP 47 tag (e.g. "en", "pt-BR", "fr", "ja"). */
  bcp47: string;
  book: string | null;
  lookedUpAt: string;
  definitions: Array<{ part_of_speech: string | null; text: string }>;
  /** Optional monolingual target-language definition (used for French KOReader cards). */
  nativeDefinition?: string | null;
}

export interface StudyItem {
  id: string;
  unitId: string;
  language: Language;
  exerciseType: ExerciseType;
  isQuickEligible: boolean;
  payload: StudyItemPayload;
  sourceRef?: string;
  /** Optional 0-based sub-lesson index within a Défi unit for article-extracted vocabulary. */
  defiSubLessonIndex?: number;
  /** Locale of learner-facing text for dynamically extracted/translated cards (e.g. "pt"). */
  contentLocale?: UiLocale;
  koreaderMeta?: KoreaderCardMeta;
}

export interface WeakSpotEpisode {
  /** ISO timestamp when this weak-spot episode began. */
  enteredAt: string;
  /** ISO timestamp when active weak-spot status cleared (null while still active). */
  exitedAt: string | null;
  /** ISO timestamp when recurring status cleared after this episode, if applicable. */
  recurringClearedAt?: string | null;
  /** True if this episode was recurring (on entry or while active). */
  recurring: boolean;
  /** 1-based lifetime episode number for this card (monotonic across recurring clears). */
  episodeNumber: number;
  /** Total misses recorded during this episode. */
  missesInEpisode: number;
  /** Distinct canonical grammar concept IDs missed during this episode (AI-graded cards). */
  mistakeTags?: string[];
}

export interface WeakSpotMemory {
  active: boolean;
  recurring: boolean;
  missCount: number;
  entryCount: number;
  rightStreak: number;
  enteredAt?: string | null;
  /** Canonical grammar concept IDs missed on the latest wrong attempt (AI-graded cards). */
  mistakeTags?: string[];
  /** Chronological lifetime log of weak-spot episodes persisted in backend and backups. */
  history?: WeakSpotEpisode[];
}

export interface CustomOverrides {
  front?: string;
  meaning?: string;
  meaningEn?: string;
  meaningPt?: string;
  meaningSourceLocale?: UiLocale;
}

export interface ReviewState {
  itemId: string;
  fsrsCard: Card;
  sprintRightCount: number; // mastered at >= 4
  isBacklogTrickle: boolean;
  deferredUntil: string | null; // YYYY-MM-DD
  lapseCount: number;
  lastMissedAt: string | null;
  /** ISO date (YYYY-MM-DD) when this card entered 21+ day FSRS mastery (cleared if forgotten). */
  masteredAt?: string;
  weakSpot?: WeakSpotMemory;
  customOverrides?: CustomOverrides;
}

export interface DailyEffortState {
  studyDate: string; // YYYY-MM-DD
  effortPoints: number;
  dailyStageAwarded: boolean;
}

export type BotanicalSpeciesId =
  // Japanese Flora (JP)
  | "camellia"
  | "bamboo"
  | "ginkgo"
  | "moss"
  | "sakura"
  | "maple"
  | "wisteria"
  | "hydrangea"
  | "bonsai"
  // French Flora (FR)
  | "lavender"
  | "olive"
  | "oak"
  | "fig"
  | "poppy"
  | "grapevine"
  | "sunflower"
  | "rose"
  | "mimosa";

export type PlantStage = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export interface GardenActiveState {
  speciesId: BotanicalSpeciesId;
  language: Language;
  stage: PlantStage; // Seed -> Sprout -> Seedling -> Leaves -> Budding -> Opening -> Full Bloom
  /** Effort points accumulated toward the next stage for the primary plant (0..PLANT_STAGE_EFFORT-1). */
  effortInStage?: number;
  /** ISO timestamp when the primary plant seed was planted. */
  plantedAt?: string;
  /** Companion active species when studying both JP and FR simultaneously. */
  secondarySpeciesId?: BotanicalSpeciesId;
  /** Independent growth stage (0..6) for the companion plant. */
  secondaryStage?: PlantStage;
  /** Effort points accumulated toward the next stage for the companion plant (0..PLANT_STAGE_EFFORT-1). */
  secondaryEffortInStage?: number;
  /** ISO timestamp when the companion plant seed was planted. */
  secondaryPlantedAt?: string;
}

export interface GardenBloomEvent {
  id: string;
  speciesId: BotanicalSpeciesId;
  language: Language;
  reason: string;
  bloomedAt: string; // ISO date
  /** ISO timestamp when this daily-study plant was originally planted (omitted for instant milestone blooms and legacy blooms). */
  plantedAt?: string;
}

export type OrchardLanguage = "PT" | "EN";

export type OrchardSpeciesId =
  // Portuguese Orchard (PT: 4 species)
  | "jabuticaba"
  | "maracuja"
  | "caju"
  | "pitanga"
  // English Orchard (EN: 4 species)
  | "blackberry"
  | "apple"
  | "pear"
  | "strawberry";

export type OrchardStage = 0 | 1 | 2 | 3 | 4;

export interface OrchardPlantState {
  speciesId: OrchardSpeciesId;
  language: OrchardLanguage;
  stage: OrchardStage; // 0=Seed, 1=Sprout, 2=Flowering, 3=Ripening, 4=Harvest
  /** Right answers accumulated toward the next stage (0..ORCHARD_STAGE_EFFORT-1). */
  effortInStage: number;
  /** ISO timestamp when this fruit was planted. */
  plantedAt?: string;
}

export interface OrchardHarvestEvent {
  id: string;
  speciesId: OrchardSpeciesId;
  language: OrchardLanguage;
  harvestedAt: string; // ISO date
  plantedAt?: string;
}

export interface OrchardState {
  active: Partial<Record<OrchardLanguage, OrchardPlantState>>;
  harvests: OrchardHarvestEvent[];
}

export type EssayCorrectionCategory =
  | "accent"
  | "spelling"
  | "agreement"
  | "grammar"
  | "vocabulary"
  | "naturalness"
  | "kanji";

export interface EssayCorrection {
  original: string;
  suggestion: string;
  note: string;
  category: EssayCorrectionCategory;
}

export interface EssayAspectScores {
  grammar: number;
  naturalness: number;
  /** French essays only (0-100): gender and singular/plural agreement. */
  agreement?: number;
  /** French essays only (0-100). */
  spelling?: number;
  /** French essays only (0-100). */
  accents?: number;
  /** Japanese essays only (0-100). */
  kanji?: number;
}

export interface EssayGradingResult {
  accuracyScore: number;
  aspectScores?: EssayAspectScores;
  naturalnessSummary: string;
  corrections: EssayCorrection[];
  patternsUsed: string[];
  kanjiUsed: string[];
  kanaForLearnedKanji: Array<{ kana: string; kanji: string; unitCode: string }>;
  /** Spoken question prompts for multi-step voice monologues. */
  stepPrompts?: string[];
  /** CEFR/JLPT level badge captured when the speaking session was completed. */
  levelBadge?: string;
}

export interface CompositionEntry {
  id: string;
  language: Language;
  prompt: string;
  essayText: string;
  grading: EssayGradingResult;
  createdAt: string;
}

export type UiLocale = "en" | "pt";

export interface SavedForLaterState {
  /** Effective Brasília study date (YYYY-MM-DD) the cards were saved on; folds back into normal stream on the next study day. */
  date: string;
  ids: string[];
}

export interface WeeklyDocSyncSchedule {
  enabled: boolean;
  /** Day of week in the user's timezone: 0 = Sunday, 1 = Monday, ..., 3 = Wednesday, ..., 6 = Saturday. */
  dayOfWeek: number;
  /** Hour of day (0..23) in the user's timezone (field name preserved for backward compatibility). */
  hourBrt: number;
  /** Optional IANA timezone (e.g. "America/Sao_Paulo", "Asia/Tokyo"); defaults to America/Sao_Paulo when omitted. */
  timezone?: string;
}

export interface StudyCalendarActivityEntry {
  id: string;
  kind: "read" | "watch";
  language: Language;
  title: string;
  chapterNumber?: number;
  bookFinished?: boolean;
}

export type StudyTimeCategory =
  | "study"
  | "lesson_recap"
  | "lesson_practice"
  | "weak_spots"
  | "read"
  | "watch"
  | "chat"
  | "essay"
  | "ask";

export interface StudyCalendarDayRecord {
  effortPoints: number;
  cardsReviewed: number;
  languages?: Language[];
  dailyGoalReached?: boolean;
  graduatedUnitIds?: string[];
  activities?: StudyCalendarActivityEntry[];
  /** Active study seconds tracked per surface (pauses when tab hidden or idle). */
  timeSeconds?: Partial<Record<StudyTimeCategory, number>>;
  /** Per-device breakdown of active study seconds so multi-device sync merges additively without double-counting. */
  timeByDevice?: Record<string, Partial<Record<StudyTimeCategory, number>>>;
  /** Daily new cards introduced today (regular + classNotes + koreader/reader pool, synced across devices). */
  newCards?: { regular?: number; classNotes?: number; koreader?: number };
  /** Deduplicated item IDs of newly introduced cards for recent days so concurrent multi-device sync merges by union instead of undercounting via Math.max. */
  newCardIds?: { regular?: string[]; classNotes?: string[]; koreader?: string[] };
  /** True when Trip mode was active for at least 1 hour on this study day. */
  tripDay?: boolean;
  /** True when this zero-review day was automatically frozen on return after 2+ missed days. */
  autoPausedDay?: boolean;
  /** Admin-only manually tracked dev/building seconds on this study day (separate from study time). */
  devSeconds?: number;
}

export type StudyCalendarLog = Record<string, StudyCalendarDayRecord>;

export type StudyLanguageMode = "JP" | "FR" | "BOTH";

export interface KoreaderSyncSettings {
  enabled: boolean;
  /** Canonical BCP 47 language tags included in Study (e.g. "en", "pt-BR", "fr", "ja"). */
  languages: string[];
}

export interface SkippedStudyCardEntry {
  until: number;
  studyDate: string;
  lockedForDay?: boolean;
}

export interface StudyStreamLockState {
  /** Effective study date (YYYY-MM-DD) this stream completion lock applies to. */
  date: string;
  /** Epoch ms when the full regular stream finished (freezes intraday due checks for today). */
  ALL?: number;
  /** Optional per-language completion timestamp when only JP finished. */
  JP?: number;
  /** Optional per-language completion timestamp when only FR finished. */
  FR?: number;
}

export interface UserSettings {
  theme: "dark" | "light";
  uiLocale?: UiLocale;
  /** Active study languages shown across TopNav, Study, Lessons, Desk and Garden. */
  studyLanguages?: StudyLanguageMode;
  showAllLang: boolean;
  /** Admin-only Kindle / KOReader vocabulary inclusion settings. */
  koreaderSync?: KoreaderSyncSettings;
  /** Orchard fruit progress and harvests for PT & EN reading vocabulary. */
  orchard?: OrchardState;
  /** Schema version for garden effort/stage scaling (4 = v2 scale + daily blooms rescaled into waiting bench). */
  gardenScaleVersion?: number;
  /** Temporary per-language queue of plants waiting on the Potting Bench while the oldest plant grows first. */
  gardenWaitingQueue?: Partial<Record<Language, Array<{ speciesId: BotanicalSpeciesId; plantedAt?: string }>>>;
  /** Same-day plant stage growths and dismissed growth-modal state, synced across devices so DayCompleteCard and StageGrowthModal stay consistent. */
  dailyPlantGrowth?: {
    date: string;
    growths: Partial<Record<Language, { fromStage: number; toStage: number }>>;
    seen?: Partial<Record<Language, { speciesId: BotanicalSpeciesId; toStage: number }>>;
  };
  autoGuidedKanji: boolean;
  /** When false (default), Study stays quiet until you tap Listen once in a session. */
  autoPlayAudio?: boolean;
  tripModeStartedAt: string | null;
  /** Admin-only manual dev timer start timestamp (ISO string when running, null/undefined when off). */
  devTimerStartedAt?: string | null;
  essayCredits: number;
  essayNextCreditAt: string;
  lastDocsSyncedAt: string | null;
  /** Partial sub-lesson indices (0..3) unlocked for Défi units; omitted means all 4 lessons unlocked when unit isn't locked. */
  defiUnlockedLessons?: Record<string, number[]>;
  /** Per-unit sub-lesson indices (0..3) currently in Sprint mode for Défi units; unlocked siblings not listed stay in Maintenance. */
  defiSprintLessons?: Record<string, number[]>;
  /** Per-unit sub-lesson indices (0..3) currently in Vocab prep mode for Défi units. */
  defiVocabPrepLessons?: Record<string, number[]>;
  /** Cards stashed for later during the current study day (synced across devices; auto-resets on the next study day). */
  savedForLater?: SavedForLaterState;
  /** Cards snoozed/skipped during the current study day (synced across devices; auto-expires after snooze or on next study day). */
  skippedStudyCards?: Record<string, SkippedStudyCardEntry>;
  /** Same-day stream completion cutoff timestamps so newly due intraday cards do not re-enter after finishing (including while saved-for-later cards remain). */
  studyStreamLock?: StudyStreamLockState;
  /** Currently active Study card ID per stream slot (synced across devices so refresh/device switch resumes on the same card). */
  pinnedStudyCards?: Record<string, string>;
  /** Unsent Desk essay and voice-chat drafts synced across devices (newest timestamp wins per language). */
  deskDrafts?: DeskDraftsState;
  /** Personal weekly Google Docs auto-sync schedule (day and hour in Brasília time). */
  weeklyDocSync?: WeeklyDocSyncSchedule;
  /** Dated study calendar history (daily effort, cards reviewed, dated reads and watched videos). */
  studyCalendar?: StudyCalendarLog;
  /** Auto-logged recent Ask nook chats (last 30) plus starred favorites kept indefinitely. */
  askLogs?: AskLogEntry[];
  /** Study item IDs deleted by the learner from the UI (synced across devices; restorable via Undo). */
  deletedItemIds?: string[];
  /** Watch videos and Read items pinned to the top of Desk shelves (auto-unpinned when completed). */
  pinnedDeskItems?: PinnedDeskItemsState;
}

export type DeskPinKind = "watch" | "read";

export interface PinnedDeskItemsState {
  watch?: string[];
  read?: string[];
}

export interface EssayDraftEntry {
  text: string;
  updatedAt: string;
}

export interface ChatDraftMessage {
  role: "assistant" | "user";
  text: string;
}

export interface ChatDraftEntry {
  activeTopic: string;
  activeGrammar?: string;
  activeCategory: "favorites" | "grammar" | "challenge" | "custom";
  messages: ChatDraftMessage[];
  pronunciationNotes: string[];
  userTurnCount: number;
  turnLimit: number;
  shouldWrapUp: boolean;
  savedAt: string;
}

export interface ClearedChatDraftTombstone {
  clearedAt: string;
}

export type ChatDraftSlot = ChatDraftEntry | ClearedChatDraftTombstone;

export interface DeskDraftsState {
  essays?: Partial<Record<Language, EssayDraftEntry>>;
  chats?: Partial<Record<Language, ChatDraftSlot>>;
}

export interface AskLogMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
}

export interface AskLogEntry {
  id: string;
  threadKey: string;
  title: string;
  language: Language | "ALL";
  contextLabel: string;
  starred: boolean;
  createdAt: string;
  updatedAt: string;
  messages: AskLogMessage[];
}

export interface NookStoreState {
  unitStates: Record<string, UnitStatus>;
  reviewStates: Record<string, ReviewState>;
  dailyEffort: DailyEffortState;
  gardenActive: GardenActiveState;
  gardenBlooms: GardenBloomEvent[];
  compositions: CompositionEntry[];
  settings: UserSettings;
  extraItems: StudyItem[]; // items pulled from live Google Docs sync
}
