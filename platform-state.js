// Future sync contract: classification only. No network transfer or split-save migration yet.
// Keep v1 backups compatible until both native and mobile clients support a new envelope.
export const DEVICE_FIELDS=Object.freeze(['themePreferences','voice','volume','voiceMuted','musicEnabled','musicVolume','auto','rate','pitch','quiet','effectsEnabled','effectsVolume','reactionVoiceMode','reactionClips','testChatter','showRomaji','showEnglish','showJapanese','autoDismiss','bubbleSeconds','voiceV05','interval','inviteInterval','greetingsEnabled','welcomeEnabled','idleMinutes','pronounce','expressiveBehavior']);
export const SHARED_FIELDS=Object.freeze(['profile','appearance','cosmetics','ownerName','ownerPronunciation','learning','learningSchema','wordLearning','poolMode','activeKana','difficulty','quizLength','learningPoolSize','quizPreset','quizTypes','progressionPreset','shortWordsEnabled','wordRows','wordShare','excludedWords','fullness','happiness','affection','last','introDay','introCount','friendship','statistics','milestones','dailyActivities']);
// Mixed fields must be split by a future sync adapter. Never blindly upload these objects.
// Focus active timer/durations are local; completed totals need idempotent shared events.
// Rewards include shared economy and local transient quiz/commitment/test state.
export const MIXED_FIELDS=Object.freeze(['rewards','focus']);
export function stateFieldScope(key){return DEVICE_FIELDS.includes(key)?'device':SHARED_FIELDS.includes(key)?'shared':MIXED_FIELDS.includes(key)?'mixed':'unclassified'}
