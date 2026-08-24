export interface UITranslations {
  continue: string;
  skip: string;
  signIn: string;
  signUp: string;
  signOut: string;
  email: string;
  password: string;
  confirmPassword: string;
  forgotPassword: string;
  createAccount: string;
  alreadyHaveAccount: string;
  dontHaveAccount: string;
  chooseLanguageTitle: string;
  chooseLanguageSubtitle: string;
  feature1Title: string;
  feature1Body: string;
  feature2Title: string;
  feature2Body: string;
  feature3Title: string;
  feature3Body: string;
  unlockTitle: string;
  unlockSubtitle: string;
  startTrial: string;
  restorePurchases: string;
  restoring: string;
  home: string;
  importTab: string;
  reviewTab: string;
  videosTab: string;
  profileTab: string;
  welcomeBack: string;
  dueToday: string;
  videosImported: string;
  cardsCreated: string;
  continueWatching: string;
  startReview: string;
  noVideosYet: string;
  importTitle: string;
  importSubtitle: string;
  pasteYoutubeUrl: string;
  importButton: string;
  importing: string;
  demoVideo: string;
  all: string;
  inProgress: string;
  completed: string;
  deleteVideo: string;
  deleteVideoConfirm: string;
  cancel: string;
  delete: string;
  noCardsDue: string;
  cardsDue: string;
  again: string;
  hard: string;
  good: string;
  easy: string;
  showAnswer: string;
  reviewComplete: string;
  subscription: string;
  manageSubscription: string;
  language: string;
  usage: string;
  saveCard: string;
  saving: string;
  cardSaved: string;
  root: string;
  lemma: string;
  pronunciation: string;
  pattern: string;
  meaning: string;
  grammar: string;
  context: string;
  analyzing: string;
  tapWordHint: string;
  yearly: string;
  monthly: string;
  saveBadge: string;
  legalText: string;
  noPurchasesFound: string;
  purchaseFailed: string;
  restoreFailed: string;
  passwordsDoNotMatch: string;
  resetEmailSent: string;
  errorGeneric: string;
  pro: string;
  free: string;
  active: string;
}

const en: UITranslations = {
  continue: 'Continue',
  skip: 'Skip',
  signIn: 'Sign In',
  signUp: 'Sign Up',
  signOut: 'Sign Out',
  email: 'Email',
  password: 'Password',
  confirmPassword: 'Confirm password',
  forgotPassword: 'Forgot password?',
  createAccount: 'Create Account',
  alreadyHaveAccount: 'Already have an account? Sign In',
  dontHaveAccount: "Don't have an account? Sign Up",
  chooseLanguageTitle: 'What language do you speak?',
  chooseLanguageSubtitle: 'We will use this for translations and AI explanations.',
  feature1Title: 'Watch Arabic videos with smart subtitles',
  feature1Body: 'Import any YouTube video and follow along with Arabic captions and translations.',
  feature2Title: 'Tap any word for instant AI analysis',
  feature2Body: 'See the root, meaning, grammar, and pronunciation without leaving the video.',
  feature3Title: 'Master vocabulary with spaced repetition',
  feature3Body: 'Save words as flashcards and review them with a proven SRS schedule.',
  unlockTitle: 'Unlock CapTube AI',
  unlockSubtitle: 'Master Arabic through video immersion',
  startTrial: 'Start 7-Day Free Trial',
  restorePurchases: 'Restore Purchases',
  restoring: 'Restoring...',
  home: 'Home',
  importTab: 'Import',
  reviewTab: 'Review',
  videosTab: 'Videos',
  profileTab: 'Profile',
  welcomeBack: 'Welcome back',
  dueToday: 'Due today',
  videosImported: 'Videos',
  cardsCreated: 'Cards',
  continueWatching: 'Continue watching',
  startReview: 'Start Review',
  noVideosYet: 'No videos yet. Import a YouTube video to get started.',
  importTitle: 'Import a video',
  importSubtitle: 'Paste a YouTube URL with Arabic captions.',
  pasteYoutubeUrl: 'YouTube URL',
  importButton: 'Import',
  importing: 'Importing...',
  demoVideo: 'Try a demo video',
  all: 'All',
  inProgress: 'In Progress',
  completed: 'Completed',
  deleteVideo: 'Delete Video',
  deleteVideoConfirm: 'This will remove the video and its captions from your library.',
  cancel: 'Cancel',
  delete: 'Delete',
  noCardsDue: 'No cards due. Save words while watching to start reviewing.',
  cardsDue: 'cards due',
  again: 'Again',
  hard: 'Hard',
  good: 'Good',
  easy: 'Easy',
  showAnswer: 'Show Answer',
  reviewComplete: 'Review complete',
  subscription: 'Subscription',
  manageSubscription: 'Manage Subscription',
  language: 'Language',
  usage: 'Usage',
  saveCard: 'Save Card',
  saving: 'Saving...',
  cardSaved: 'Card saved',
  root: 'Root',
  lemma: 'Lemma',
  pronunciation: 'Pronunciation',
  pattern: 'Pattern',
  meaning: 'Meaning',
  grammar: 'Grammar',
  context: 'Context',
  analyzing: 'Analyzing word...',
  tapWordHint: 'Tap an Arabic word for AI analysis',
  yearly: 'Yearly',
  monthly: 'Monthly',
  saveBadge: 'SAVE 16%',
  legalText: 'Cancel anytime. Recurring billing after trial ends.',
  noPurchasesFound: 'No active subscriptions were found for your account.',
  purchaseFailed: 'Purchase failed. Please try again.',
  restoreFailed: 'Restore failed. Please try again.',
  passwordsDoNotMatch: 'Passwords do not match.',
  resetEmailSent: 'Check your email for a reset link.',
  errorGeneric: 'Something went wrong. Please try again.',
  pro: 'Pro',
  free: 'Free',
  active: 'Active',
};

/**
 * UI copy keyed by the user's target language.
 * Reconstructed because the qalam web repo is not hosted yet.
 * Replace with the web `lib/translations.ts` when that file is available.
 * Unknown languages fall back to English.
 */
export function getTranslations(_languageCode: string): UITranslations {
  return en;
}
