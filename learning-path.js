import {kana,MASTERY_MAX} from './learning.js?v=0970';
import {shortWords} from './words.js?v=0970';
import {kanjiSummary,STARTER_KANJI} from './kanji.js?v=0932';
import {grammarSummary,GRAMMAR_LESSONS} from './grammar.js?v=0932';
// Broad goals paraphrased from official JLPT level summary; not an exam syllabus.
export const PATH_LEVELS=Object.freeze([
 {id:'N5',title:'Beginner foundation',description:'Recognise basic written expressions and understand short, slowly spoken everyday exchanges.',coverage:'Starter activities available; substantial additional study is needed.'},
 {id:'N4',title:'Basic Japanese',description:'Read familiar everyday passages and follow slowly spoken daily conversations.',coverage:'Future curriculum; not yet available as a complete path.'},
 {id:'N3',title:'Intermediate bridge',description:'Understand everyday texts and conversations with more natural pacing.',coverage:'Future curriculum; not yet available as a complete path.'},
 {id:'N2',title:'Upper intermediate',description:'Understand a wider range of everyday and general-interest reading and listening.',coverage:'Future curriculum; not yet available as a complete path.'},
 {id:'N1',title:'Advanced comprehension',description:'Follow complex written arguments and spoken material in varied contexts.',coverage:'Future curriculum; not yet available as a complete path.'}
].map(Object.freeze));
function countMastered(items,records){return items.filter(k=>Number.isInteger(records?.[k.char]?.level)&&records[k.char].level===MASTERY_MAX).length}
function safeSummary(fn){try{return fn()}catch{return null}}
export function learningPathSnapshot(s={}){
 const k=safeSummary(()=>kanjiSummary(s.kanjiProgress)),g=safeSummary(()=>grammarSummary(s.grammarProgress));
 return [
 {id:'hiragana',label:'Hiragana',done:countMastered(kana.filter(k=>k.script===0),s.learning),total:kana.filter(k=>k.script===0).length,unit:'mastered',tab:'hiraTab'},
 {id:'katakana',label:'Katakana',done:countMastered(kana.filter(k=>k.script===1),s.learning),total:kana.filter(k=>k.script===1).length,unit:'mastered',tab:'kataTab'},
 {id:'vocabulary',label:'Built-in vocabulary',done:countMastered(shortWords,s.wordLearning),total:shortWords.length,unit:'mastered',tab:'vocabTab'},
 {id:'kanji',label:'Starter kanji',done:k?.practised??null,total:STARTER_KANJI.length,unit:'meaning and reading answered correctly',tab:'kanjiTab'},
 {id:'grammar',label:'Starter grammar',done:g?.completed.length??null,total:GRAMMAR_LESSONS.length,unit:'lessons completed',tab:'grammarTab'}
 ];
}
export function pathSuggestion(metrics){return metrics.find(x=>x.done!==null&&x.done<x.total)?.id??null}
