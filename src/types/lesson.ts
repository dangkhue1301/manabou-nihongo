export type VolumeId = 'vol3' | 'vol4';

export type LessonTab =
  | 'reading'
  | 'vocab'
  | 'grammar'
  | 'review'
  | 'speaking'
  | 'writing';

export interface TextbookIllustration {
  src: string;
  page: number;
  altJp: string;
  captionJp: string;
  captionVi: string;
}

export interface CatalogLesson {
  id: string;
  volume: VolumeId;
  lessonNumber: number;
  title: string;
  titleVi: string;
  goal: string;
  goalVi: string;
  commTheme: string;
  commThemeVi: string;
  grammarTags: string[];
  bookPageStart: number;
  available: boolean;
  previewImage?: string;
}

export interface BilingualLine {
  jp: string;
  vi: string;
}

export interface ReadingParagraph extends BilingualLine {
  /** Optional sentence-level breakdown for per-sentence Vietnamese translation */
  sentences?: BilingualLine[];
}

export interface DialogueLine {
  speaker: string;
  jp: string;
  vi: string;
  note?: string;
}

export interface ReadingQuestion {
  id: string;
  number: number;
  jp: string;
  vi: string;
  sampleAnswerJp: string;
  sampleAnswerVi: string;
}

export interface ReadingSummaryChoice {
  id: string;
  instruction: BilingualLine;
  choices: (BilingualLine & { id: string; label: string })[];
  correctChoiceId?: string;
  explanation?: BilingualLine;
}

export interface TextbookTable {
  title: BilingualLine;
  columns?: BilingualLine[];
  rows: BilingualLine[][];
  /** Paragraph count before the table, or zero before the passage. */
  afterParagraph?: number;
  note?: BilingualLine;
}

export interface ReadingSection {
  format: 'email' | 'dialogue' | 'letter' | 'article';
  subtitle?: string;
  subtitleVi?: string;
  illustration?: TextbookIllustration;
  additionalIllustrations?: TextbookIllustration[];
  emailMeta?: {
    to: string;
    cc: string;
    subject: string;
    subjectVi: string;
  };
  salutation?: string;
  salutationVi?: string;
  signature?: string;
  paragraphs?: ReadingParagraph[];
  dialogue?: DialogueLine[];
  cafeMenu?: {
    drinks: { name: string; price: string }[];
    foods: { name: string; price: string }[];
  };
  questions: ReadingQuestion[];
  tables?: TextbookTable[];
  summaryMcq?: ReadingSummaryChoice;
}

export interface VocabItem {
  id: string;
  word: string;
  reading: string;
  meaningVi: string;
  pos: string;
  page: number;
  section: 'reading' | 'grammar' | 'review' | 'applied';
  note?: string;
}

export interface GrammarSubPattern {
  label: string;
  formula: string;
  nuanceJp: string;
  nuanceVi: string;
  examples: BilingualLine[];
}

export interface PracticeItem {
  id: string;
  numberLabel: string;
  contextJp?: string;
  contextVi?: string;
  promptJp: string;
  /** Optional rich segments when the textbook underlines a specific phrase to rewrite */
  promptParts?: { text: string; underlined?: boolean }[];
  promptVi?: string;
  blankBefore?: string;
  blankAfter?: string;
  choices?: string[];
  acceptedAnswers?: string[];
  sampleAnswerJp: string;
  sampleAnswerVi: string;
  hint?: string;
  blanks?: {
    /** Fixed text surrounding each blank, with one more segment than blanks. */
    segments: string[];
    /** Alternative answers for each blank, in the same order. Omit for open prompts. */
    acceptedAnswers?: string[][];
  };
}

export interface PracticeGroup {
  id: string;
  titleJp: string;
  instructionJp: string;
  instructionVi: string;
  example?: BilingualLine;
  mode: 'fill-in' | 'choice' | 'rewrite' | 'open';
  items: PracticeItem[];
}

export interface GrammarPoint {
  id: string;
  number: number;
  pattern: string;
  patternVi: string;
  explanationVi: string;
  illustration?: TextbookIllustration;
  subPatterns: GrammarSubPattern[];
  practices: PracticeGroup[];
}

export interface UsageCase {
  labelJp: string;
  labelVi: string;
  tone: 'polite' | 'casual' | 'good' | 'bad';
  lines: DialogueLine[];
}

export interface FlowStep {
  stepJp: string;
  stepVi: string;
  exampleJp: string;
  exampleVi: string;
}

export interface ReviewSection {
  reviewTopicJp: string;
  reviewTopicVi: string;
  corePattern: string;
  formulas: string[];
  examples: BilingualLine[];
  otherExpressions: BilingualLine[];
  usageTitleJp: string;
  usageTitleVi: string;
  usageCases: UsageCase[];
  adviceTitleJp: string;
  adviceTitleVi: string;
  adviceRuleJp: string;
  adviceRuleVi: string;
  flowSteps: FlowStep[];
  extraNote?: {
    titleJp: string;
    titleVi: string;
    descriptionJp?: string;
    descriptionVi?: string;
    items?: { jp: string; vi: string; badge?: 'ok' | 'ng' | 'tip' }[];
  };
  practices: PracticeGroup[];
}

export interface SpeakingLine {
  speaker: string;
  jp: string;
  vi: string;
  /** Optional template with placeholders from {{a}} through {{e}} */
  templateJp?: string;
}

export type SpeakingSlot = 'a' | 'b' | 'c' | 'd' | 'e';

export interface SpeakingTask {
  id: string;
  label: string;
  titleJp?: string;
  titleVi: string;
  replacements: Partial<
    Record<SpeakingSlot, { jp: string; spokenJp?: string; vi: string }>
  >;
}

export interface SpeakingSection {
  situationJp?: string;
  situationVi: string;
  instructionJp: string;
  instructionVi: string;
  illustration?: TextbookIllustration;
  dialogue: SpeakingLine[];
  originalSlots: Partial<Record<SpeakingSlot, string>>;
  tasks: SpeakingTask[];
  additionalDialogues?: { id: string; titleJp: string; lines: SpeakingLine[] }[];
  presentation?: PracticeGroup;
}

export interface WritingOutlineQuestion {
  num: string;
  questionJp: string;
  questionVi: string;
  exampleJp?: string;
}

export interface WritingSection {
  titleJp?: string;
  promptJp: string;
  promptVi: string;
  illustration?: TextbookIllustration;
  format: 'email' | 'letter-outline' | 'postcard' | 'free';
  bodyFields?: { id: string; titleJp: string; titleVi: string }[];
  outlineQuestions?: WritingOutlineQuestion[];
  outlineExampleSentence?: BilingualLine;
  postcardMeta?: {
    postalCode: string;
    recipientAddress: string;
    recipientName: string;
  };
  checklist: {
    id: string;
    labelJp?: string;
    label: string;
    keywords: string[];
    requireBody?: boolean;
    requireAttend?: 'attend' | 'absent';
  }[];
  sampleJp: string;
  sampleVi: string;
}

export interface LessonDetail {
  id: string;
  contentReview?: 'machine';
  reading: ReadingSection;
  vocabulary: VocabItem[];
  grammarPoints: GrammarPoint[];
  review: ReviewSection;
  speaking: SpeakingSection;
  writing: WritingSection;
}
