import {createUiTranslator} from './localization.js?v=0956';
import {listeningRound,listeningScore} from './listening.js?v=0932';
export function mountListeningChallenge(audio,showModes,t=createUiTranslator().t,explanations=null){
 const el=id=>document.getElementById(id);let round=null,generation=0,heard=false,answered=false,playing=false,displayChoices=[];
 const status=text=>{el('challengeStatus').textContent=text};
 function stop(){generation++;audio.stop();playing=false}
 function reset(){stop();round=null;el('challengeRound').hidden=true}
 function ready(){const ok=audio.available();el('challengeAudioNote').textContent=ok?t('listen.voice',{name:audio.voiceName()}):t('listen.audioMissing');return ok}
 function buttons(){const ok=ready();el('challengePlay').disabled=!ok||playing;el('challengeSlow').disabled=!ok||playing;el('challengeReveal').disabled=answered;for(const b of el('challengeChoices').children)b.disabled=!heard||answered||playing}
 function next(){
  stop();heard=false;answered=false;
  const q=round.items[round.index];
  if(!q){const s=listeningScore(round.results);el('challengeCount').textContent=t('listen.complete');el('challengeQuestion').hidden=true;el('challengeSummary').hidden=false;el('challengeSummary').textContent=t('listen.score',{correct:s.correct,answered:s.answered,skipped:s.skipped});return}
  el('challengeSummary').hidden=true;el('challengeQuestion').hidden=false;el('challengeCount').textContent=(round.index+1)+' / '+round.items.length;
  el('challengeAnswer').hidden=true;for(const id of ['challengeJapanese','challengeReading','challengeMeaning','challengeFeedback'])el(id).textContent='';
  displayChoices=explanations?.listeningChoices(q)||q.choices.map(value=>({value,text:value,lang:'en'}));
  el('challengeNext').hidden=true;status(t(displayChoices[0]?.lang==='en'?'listen.beforeChoice':'listen.beforeLocalizedChoice'));
  const opts=el('challengeChoices');opts.replaceChildren();
  for(const choice of q.choices){const b=document.createElement('button');b.type='button';const shown=displayChoices.find(entry=>entry.value===choice)||{text:choice,lang:'en'};b.textContent=shown.text;b.lang=shown.lang;b.onclick=()=>{if(round&&!answered&&heard&&!playing)finish(choice===q.meaning?'correct':'incorrect')};opts.append(b)}
  buttons();
 }
 function finish(result){if(!round||answered)return;stop();answered=true;round.results.push(result);const q=round.items[round.index];
  el('challengeJapanese').textContent=q.japanese;el('challengeReading').textContent=q.reading;{const shown=displayChoices.find(entry=>entry.value===q.meaning)||{text:q.meaning,lang:'en'};el('challengeMeaning').textContent=shown.text;el('challengeMeaning').lang=shown.lang}
  el('challengeFeedback').textContent=result==='correct'?t('listen.correct'):result==='incorrect'?t('listen.incorrect'):t('listen.revealed');
  el('challengeAnswer').hidden=false;el('challengeNext').hidden=false;el('challengeNext').textContent=round.index+1===round.items.length?t('common.finish'):t('common.next');status('');buttons();
 }
 function play(slow){
  if(!round||playing||!round.items[round.index])return;
  if(!audio.available()){buttons();status(t('listen.audioUnavailable'));return}
  const token=++generation;playing=true;status(t('listen.playing'));buttons();
  audio.play(round.items[round.index].japanese,slow,ok=>{if(token!==generation||!round)return;playing=false;if(ok)heard=true;status(ok?t('listen.choose'):t('listen.playbackFailed'));buttons()});
 }
 el('challengePlay').onclick=()=>play(false);el('challengeSlow').onclick=()=>play(true);
 el('challengeReveal').onclick=()=>finish('skipped');el('challengeNext').onclick=()=>{if(round&&answered){round.index++;next()}};
 el('challengeBack').onclick=()=>{reset();showModes()};
 function start(kind){reset();round={items:listeningRound(kind),index:0,results:[]};el('practiceMenu').hidden=true;el('practiceRound').hidden=true;el('communityRound').hidden=true;el('challengeRound').hidden=false;next()}
 return {start,reset,interrupt(){if(playing){stop();status(t('listen.interrupted'));buttons()}},refresh(){if(round&&round.items[round.index])buttons()}};
}
