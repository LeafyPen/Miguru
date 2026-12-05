// Future sync contract: classification only. No network transfer or split-save migration yet.
// Keep v1 backups compatible until both native and mobile clients support a new envelope.
export const DEVICE_FIELDS=Object.freeze(['voice','volume','auto','rate','pitch','quiet','effectsEnabled','effectsVolume','reactionVoiceMode','reactionClips','testChatter','showRomaji','showEnglish','showJapanese','autoDismiss','bubbleSeconds']);
export const SHARED_FIELDS=Object.freeze(['profile','appearance','ownerName','ownerPronunciation','learning','learningSchema','wordLearning','poolMode','activeKana','difficulty','quizLength','learningPoolSize','quizPreset','quizTypes','progressionPreset','shortWordsEnabled','wordRows','wordShare','excludedWords','fullness','happiness','affection','friendship','statistics','milestones','rewards','focus']);
export function stateFieldScope(key){return DEVICE_FIELDS.includes(key)?'device':SHARED_FIELDS.includes(key)?'shared':'unclassified'}
