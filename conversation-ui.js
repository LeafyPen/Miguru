import {createUiTranslator} from './localization.js?v=0950';
import {CONVERSATION_SCENARIOS,conversationScenario,conversationChoices,conversationFeedback} from './conversation.js?v=0932';
export function mountConversation(audio,showModes,translate=createUiTranslator().t,explanations=null){
 const el=id=>document.getElementById(id);
 let scenario=null,index=0,answered=false,hint=false,playing=false,generation=0,firstCorrect=0,attempted=false;
 const status=s=>{el('conversationStatus').textContent=s};
 const scenarioText=(s,field)=>explanations?.conversationScenario(s,field)||{text:s[field],lang:'en'};
 const turnText=(t,field)=>explanations?.conversationTurn(t,field)||{text:field==='meaning'?t.prompt.meaning:t[field],lang:'en'};
 const responseText=(t,response)=>explanations?.conversationResponse(t,response)||{text:response.meaning,lang:'en'};
 function setDisplay(id,display){el(id).textContent=display.text;el(id).lang=display.lang}
 function appendMeaning(id,prefix,display){const node=document.createElement('span');node.textContent=display.text;node.lang=display.lang;el(id).replaceChildren(prefix,node)}
 function stop(){generation++;audio.stop();playing=false}
 function refresh(){const ok=audio.available();el('conversationAudioNote').textContent=ok?translate('conversation.voice',{name:audio.voiceName()}):translate('conversation.audioUnavailable');el('conversationPlay').disabled=!ok||playing;el('conversationModelPlay').disabled=!ok||playing}
 function reset(){stop();scenario=null;el('conversationRound').hidden=true;el('conversationChoices').replaceChildren();el('conversationFeedback').hidden=true}
 function play(line){if(!scenario||playing||!audio.available())return;const token=++generation;playing=true;refresh();status(translate('listen.playing'));audio.play(line.japanese,false,ok=>{if(token!==generation||!scenario)return;playing=false;status(ok?'':translate('conversation.playbackFailed'));refresh()})}
 function next(){
  stop();answered=false;hint=false;attempted=false;status('');
  const t=scenario.turns[index];
  if(!t){el('conversationQuestion').hidden=true;el('conversationSummary').hidden=false;el('conversationCount').textContent=translate('conversation.complete');el('conversationSummary').textContent=translate('conversation.score',{title:scenarioText(scenario,'title').text,correct:firstCorrect,total:scenario.turns.length});return}
  el('conversationQuestion').hidden=false;el('conversationSummary').hidden=true;{const title=scenarioText(scenario,'title');setDisplay('conversationCount',{text:title.text+' · '+(index+1)+' / '+scenario.turns.length,lang:title.lang})}
  setDisplay('conversationRole',scenarioText(scenario,'role'));setDisplay('conversationContext',scenarioText(scenario,'context'));
  el('conversationJapanese').textContent=t.prompt.japanese;el('conversationReading').textContent=t.prompt.reading;setDisplay('conversationMeaning',turnText(t,'meaning'));setDisplay('conversationGoal',turnText(t,'goal'));
  el('conversationHintText').hidden=true;el('conversationHint').textContent=translate('practice.showHint');el('conversationHint').setAttribute('aria-expanded','false');
  el('conversationFeedback').hidden=true;el('conversationNext').hidden=true;el('conversationRetry').hidden=true;
  const choices=el('conversationChoices');choices.replaceChildren();
  for(const o of conversationChoices(t)){const b=document.createElement('button');b.type='button';b.lang='ja';b.textContent=o.japanese;b.dataset.response=o.id;b.onclick=()=>{
   if(answered||!scenario||scenario.turns[index]!==t)return;const f=conversationFeedback(t,o.id);
   if(!attempted&&f.ok)firstCorrect++;attempted=true;answered=true;stop();
   for(const child of choices.children)child.disabled=true;
   el('conversationResult').textContent=f.ok?translate('conversation.good'):translate('conversation.different');
   appendMeaning('conversationChosen',f.choice.japanese+' · '+f.choice.reading+' · ',responseText(t,f.choice));
   el('conversationModel').textContent=f.model.japanese;appendMeaning('conversationModelReading',f.model.reading+' · ',responseText(t,f.model));setDisplay('conversationExplanation',turnText(t,'explanation'));
   el('conversationFeedback').hidden=false;el('conversationNext').hidden=false;el('conversationNext').textContent=index+1===scenario.turns.length?translate('common.finish'):translate('practice.nextTurn');el('conversationRetry').hidden=f.ok;refresh();
  };choices.append(b)}
  refresh();
 }
 function start(id){const selected=conversationScenario(id);if(!selected)return;reset();scenario=selected;index=0;firstCorrect=0;el('practiceMenu').hidden=true;el('practiceRound').hidden=true;el('communityRound').hidden=true;el('challengeRound').hidden=true;el('conversationRound').hidden=false;next()}
 el('conversationSelect').replaceChildren();for(const s of CONVERSATION_SCENARIOS)el('conversationSelect').append(new Option(scenarioText(s,'title').text,s.id));
 el('conversationStart').onclick=()=>start(el('conversationSelect').value);
 el('conversationHint').onclick=()=>{hint=!hint;el('conversationHintText').hidden=!hint;el('conversationHint').textContent=hint?translate('practice.hideHint'):translate('practice.showHint');el('conversationHint').setAttribute('aria-expanded',String(hint))};
 el('conversationPlay').onclick=()=>{if(scenario?.turns[index])play(scenario.turns[index].prompt)};
 el('conversationModelPlay').onclick=()=>{if(scenario?.turns[index]&&answered)play(scenario.turns[index].options.find(o=>o.id===scenario.turns[index].answer))};
 el('conversationRetry').onclick=()=>{if(!scenario||!answered)return;stop();answered=false;el('conversationFeedback').hidden=true;el('conversationNext').hidden=true;el('conversationRetry').hidden=true;for(const b of el('conversationChoices').children)b.disabled=false;refresh()};
 el('conversationNext').onclick=()=>{if(scenario&&answered){index++;next()}};
 el('conversationBack').onclick=()=>{reset();showModes()};
 return {reset,interrupt(){if(playing){stop();status(translate('conversation.interrupted'));refresh()}},refresh(){if(scenario&&scenario.turns[index])refresh()}};
}
