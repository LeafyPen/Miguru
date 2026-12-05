import {CONVERSATION_SCENARIOS,conversationScenario,conversationChoices,conversationFeedback} from './conversation.js?v=0927';
export function mountConversation(audio,showModes){
 const el=id=>document.getElementById(id);
 let scenario=null,index=0,answered=false,hint=false,playing=false,generation=0,firstCorrect=0,attempted=false;
 const status=s=>{el('conversationStatus').textContent=s};
 function stop(){generation++;audio.stop();playing=false}
 function refresh(){const ok=audio.available();el('conversationAudioNote').textContent=ok?'Device Japanese voice: '+audio.voiceName():'Japanese audio unavailable or paused. You can practise using text.';el('conversationPlay').disabled=!ok||playing;el('conversationModelPlay').disabled=!ok||playing}
 function reset(){stop();scenario=null;el('conversationRound').hidden=true;el('conversationChoices').replaceChildren();el('conversationFeedback').hidden=true}
 function play(line){if(!scenario||playing||!audio.available())return;const token=++generation;playing=true;refresh();status('Playing Japanese audio…');audio.play(line.japanese,false,ok=>{if(token!==generation||!scenario)return;playing=false;status(ok?'':'Playback did not complete. Text is still available.');refresh()})}
 function next(){
  stop();answered=false;hint=false;attempted=false;status('');
  const t=scenario.turns[index];
  if(!t){el('conversationQuestion').hidden=true;el('conversationSummary').hidden=false;el('conversationCount').textContent='Conversation complete';el('conversationSummary').textContent='You finished '+scenario.title+' · '+firstCorrect+' / '+scenario.turns.length+' correct on the first attempt. Practise again anytime. No rewards or mastery changes.';return}
  el('conversationQuestion').hidden=false;el('conversationSummary').hidden=true;el('conversationCount').textContent=scenario.title+' · '+(index+1)+' / '+scenario.turns.length;
  el('conversationRole').textContent=scenario.role;el('conversationContext').textContent=scenario.context;
  el('conversationJapanese').textContent=t.prompt.japanese;el('conversationReading').textContent=t.prompt.reading;el('conversationMeaning').textContent=t.prompt.meaning;el('conversationGoal').textContent=t.goal;
  el('conversationHintText').hidden=true;el('conversationHint').textContent='Show reading and meaning';el('conversationHint').setAttribute('aria-expanded','false');
  el('conversationFeedback').hidden=true;el('conversationNext').hidden=true;el('conversationRetry').hidden=true;
  const choices=el('conversationChoices');choices.replaceChildren();
  for(const o of conversationChoices(t)){const b=document.createElement('button');b.type='button';b.lang='ja';b.textContent=o.japanese;b.dataset.response=o.id;b.onclick=()=>{
   if(answered||!scenario||scenario.turns[index]!==t)return;const f=conversationFeedback(t,o.id);
   if(!attempted&&f.ok)firstCorrect++;attempted=true;answered=true;stop();
   for(const child of choices.children)child.disabled=true;
   el('conversationResult').textContent=f.ok?'Good response!':'That means something different in this situation.';
   el('conversationChosen').textContent=f.choice.japanese+' · '+f.choice.reading+' · '+f.choice.meaning;
   el('conversationModel').textContent=f.model.japanese;el('conversationModelReading').textContent=f.model.reading+' · '+f.model.meaning;el('conversationExplanation').textContent=f.explanation;
   el('conversationFeedback').hidden=false;el('conversationNext').hidden=false;el('conversationNext').textContent=index+1===scenario.turns.length?'Finish':'Next turn';el('conversationRetry').hidden=f.ok;refresh();
  };choices.append(b)}
  refresh();
 }
 function start(id){const selected=conversationScenario(id);if(!selected)return;reset();scenario=selected;index=0;firstCorrect=0;el('practiceMenu').hidden=true;el('practiceRound').hidden=true;el('communityRound').hidden=true;el('challengeRound').hidden=true;el('conversationRound').hidden=false;next()}
 el('conversationSelect').replaceChildren();for(const s of CONVERSATION_SCENARIOS)el('conversationSelect').append(new Option(s.title,s.id));
 el('conversationStart').onclick=()=>start(el('conversationSelect').value);
 el('conversationHint').onclick=()=>{hint=!hint;el('conversationHintText').hidden=!hint;el('conversationHint').textContent=hint?'Hide reading and meaning':'Show reading and meaning';el('conversationHint').setAttribute('aria-expanded',String(hint))};
 el('conversationPlay').onclick=()=>{if(scenario?.turns[index])play(scenario.turns[index].prompt)};
 el('conversationModelPlay').onclick=()=>{if(scenario?.turns[index]&&answered)play(scenario.turns[index].options.find(o=>o.id===scenario.turns[index].answer))};
 el('conversationRetry').onclick=()=>{if(!scenario||!answered)return;stop();answered=false;el('conversationFeedback').hidden=true;el('conversationNext').hidden=true;el('conversationRetry').hidden=true;for(const b of el('conversationChoices').children)b.disabled=false;refresh()};
 el('conversationNext').onclick=()=>{if(scenario&&answered){index++;next()}};
 el('conversationBack').onclick=()=>{reset();showModes()};
 return {reset,interrupt(){if(playing){stop();status('Audio interrupted. Read the text or play again.');refresh()}},refresh(){if(scenario&&scenario.turns[index])refresh()}};
}
