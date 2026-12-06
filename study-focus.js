// Display preference only. Does not change quiz eligibility, mastery, rewards or entitlements.
export const STUDY_FOCUSES=Object.freeze(['kana','N5','N4','N3','N2','N1','all']);
export function normalizeStudyFocus(value,fresh=false){return STUDY_FOCUSES.includes(value)?value:fresh?'kana':'all'}
export function studyFocusView(value){
 const mode=normalizeStudyFocus(value),beginner=mode==='kana',all=mode==='all',future=!beginner&&!all&&mode!=='N5';
 return {mode,beginner,all,future,tabs:all?['hiraTab','kataTab','vocabTab','kanjiTab','grammarTab','personalTab']:beginner?['hiraTab','kataTab']:['vocabTab','kanjiTab','grammarTab','personalTab'],practice:all?['writing','listening','building','weakness']:beginner?['writing','listening','weakness']:['building'],extra:!beginner};
}
