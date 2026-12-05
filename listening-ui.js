import {listeningRound,listeningScore} from './listening.js?v=0931';
export function mountListeningChallenge(audio,showModes){
 const el=id=>document.getElementById(id);let round=null,generation=0,heard=false,answered=false,playing=false;
 const status=text=>{el('challengeStatus').textContent=text};
 function stop(){generation++;audio.stop();playing=false}
 function reset(){stop();round=null;el('challengeRound').hidden=true}
 function ready(){const ok=audio.available();el('challengeAudioNote').textContent=ok?'On-device Japanese voice: '+audio.voiceName()+'.':'No on-device Japanese voice available, or audio paused. You can reveal the text without scoring.';return ok}
 function buttons(){const ok=ready();el('challengePlay').disabled=!ok||playing;el('challengeSlow').disabled=!ok||playing;el('challengeReveal').disabled=answered;for(const b of el('challengeChoices').children)b.disabled=!heard||answered||playing}
 function next(){
  stop();heard=false;answered=false;
  const q=round.items[round.index];
  if(!q){const s=listeningScore(round.results);el('challengeCount').textContent='Listening complete';el('challengeQuestion').hidden=true;el('challengeSummary').hidden=false;el('challengeSummary').textContent=s.correct+' / '+s.answered+' correct · '+s.skipped+' revealed or skipped. No mastery or rewards changed.';return}
  el('challengeSummary').hidden=true;el('challengeQuestion').hidden=false;el('challengeCount').textContent=(round.index+1)+' / '+round.items.length;
  el('challengeAnswer').hidden=true;for(const id of ['challengeJapanese','challengeReading','challengeMeaning','challengeFeedback'])el(id).textContent='';
  el('challengeNext').hidden=true;status('Listen before choosing the English meaning.');
  const opts=el('challengeChoices');opts.replaceChildren();
  for(const choice of q.choices){const b=document.createElement('button');b.type='button';b.textContent=choice;b.onclick=()=>{if(round&&!answered&&heard&&!playing)finish(choice===q.meaning?'correct':'incorrect')};opts.append(b)}
  buttons();
 }
 function finish(result){if(!round||answered)return;stop();answered=true;round.results.push(result);const q=round.items[round.index];
  el('challengeJapanese').textContent=q.japanese;el('challengeReading').textContent=q.reading;el('challengeMeaning').textContent=q.meaning;
  el('challengeFeedback').textContent=result==='correct'?'Correct!':result==='incorrect'?'Keep practising.':'Text revealed — not scored.';
  el('challengeAnswer').hidden=false;el('challengeNext').hidden=false;el('challengeNext').textContent=round.index+1===round.items.length?'Finish':'Next';status('');buttons();
 }
 function play(slow){
  if(!round||playing||!round.items[round.index])return;
  if(!audio.available()){buttons();status('Audio unavailable. Reveal the text or return to Modes.');return}
  const token=++generation;playing=true;status('Playing Japanese audio…');buttons();
  audio.play(round.items[round.index].japanese,slow,ok=>{if(token!==generation||!round)return;playing=false;if(ok)heard=true;status(ok?'Choose the meaning, or listen again.':'Playback did not complete. Replay or reveal the text.');buttons()});
 }
 el('challengePlay').onclick=()=>play(false);el('challengeSlow').onclick=()=>play(true);
 el('challengeReveal').onclick=()=>finish('skipped');el('challengeNext').onclick=()=>{if(round&&answered){round.index++;next()}};
 el('challengeBack').onclick=()=>{reset();showModes()};
 function start(kind){reset();round={items:listeningRound(kind),index:0,results:[]};el('practiceMenu').hidden=true;el('practiceRound').hidden=true;el('communityRound').hidden=true;el('challengeRound').hidden=false;next()}
 return {start,reset,interrupt(){if(playing){stop();status('Playback interrupted. Listen again or reveal the text.');buttons()}},refresh(){if(round&&round.items[round.index])buttons()}};
}
