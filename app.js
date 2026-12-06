import {suggestCompanionName} from './name-generator.js?v=0933';
import {normalizeStudyFocus,studyFocusView} from './study-focus.js?v=0932';import {weeklyRecap} from './weekly-recap.js?v=0932';import {mountLearningPath} from './learning-path-ui.js?v=0932';import {mountConversation} from './conversation-ui.js?v=0932';import {createListeningAudio} from './listening-audio.js?v=0932';import {mountListeningChallenge} from './listening-ui.js?v=0932';import {normalizeGrammarProgress} from './grammar.js?v=0932';import {mountGrammar} from './grammar-notebook.js?v=0932';import {normalizeKanjiProgress} from './kanji.js?v=0932';import {mountKanji} from './kanji-notebook.js?v=0932';import {normalizePersonalWords,addPersonalWord} from './personal-words.js?v=0932';import {mountPersonalWords} from './personal-notebook.js?v=0932';import {dailyWord} from './daily-word.js?v=0932';import {lines,greeting,chatter,petLines,returnLines,pick,period,openingGreeting} from './dialogue.js?v=092';import {buildQuiz,grade,options,matches,kana,migrateLearning,MASTERY_MAX,LEARNING_SCHEMA,eligibleKana} from './learning.js?v=066';import {mountNotebook} from './notebook.js?v=0932';import {shortWords,QUIZ_TYPES,normalizeStudyPreferences,eligibleWords,wordOptions,chooseFormat,studyQuestions,gradeWord} from './words.js?v=091';import {DAILY_CAP,POINTS_PER_CORRECT,STRIKE_LIMIT,GRACE_MINUTES,CHEST_PRICE,ITEMS,normalizeRewards,rollover,award,strike,buy,dueCommitment,markHandled,prepareRewards,grantTestCredit,purchaseReward,finishReveal,openPurchasedChest,EQUIPMENT_SLOTS,equippedItems,equipItem,chestOdds} from './rewards.js?v=0932';import {FRIEND_LEVELS,normalizeFriendship,friendshipLevel,earnFriendship,friendshipPool} from './friendship.js?v=0910';import {ambientMood,contextualChatter,normalizeReactionClips,createReactionPlayer} from './behavior.js?v=080';import {normalizeStatistics,recordCompletedQuiz,statisticsSnapshot,studyStreaks} from './statistics.js?v=097';import {MILESTONES,normalizeMilestones,unlockMilestones,milestoneProgress} from './achievements.js?v=0910';import {FORMS,normalizeAppearance,companionForm,accessoryAnchor} from './appearance.js?v=097';import {normalizeEffects,createEffectsPlayer} from './effects.js?v=0932';import {PRACTICE_MODES,practicePool,practiceRound,listeningChoices,wordTiles,pointOnPad} from './practice.js?v=098';import {createLocalSaveStore} from './storage.js?v=099';import {normalizeFocus,startFocus,stopFocus,focusRemaining,finishFocus} from './focus.js?v=0910';import {normalizeProfile,profileVersionSupported,profileAge,TRAIT_DEFAULTS} from './profile.js?v=0932';import {createContentRegistry} from './content-registry.js?v=0932';import {PERSONALITIES,TRAIT_INFO,personalityPreset,personalityLine,personalityMotion} from './personality.js?v=0932';import {THEMES,UI_STYLES,normalizeThemePrefs,resolveTheme,applyTheme} from './themes.js?v=0938';import {MOD_LIMITS,parseModPack,exportModPackage,emptyModLibrary,installModPack,changeModLibrary,enabledModThemes,createModStore} from './theme-mods.js?v=0932';import {isCosmeticRef,normalizeCosmetics,activeCosmetics,visualEquipment,COSMETIC_SLOTS} from './cosmetic-assets.js?v=0932';import {activeBehaviorPacks,modDialogueLine} from './behavior-mods.js?v=0932';import {MEDIA_KINDS,activeMedia,selectedMedia,mediaVoiceClips} from './media-mods.js?v=0932';let modMotion=null;import {activeStudyRoom,selectedRoom,roomArtwork} from './study-room-mods.js?v=0932';import {resolveModAvailability,compareModVersions} from './workshop-packaging.js?v=0932';let desktopState=null,desktopChanging=false,desktopAlertSent=null,desktopPointerClick=false;const $=id=>document.getElementById(id);const modStore=createModStore(()=>localStorage);let modRecord=modStore.read(),modRevision=0;const saveStore=createLocalSaveStore(()=>localStorage);const defaults={appearance:'slime',expressiveBehavior:true,reactionVoiceMode:'responsive',reactionClips:{},quizPreset:'classic',quizTypes:['character','sound','english'],progressionPreset:'classic',shortWordsEnabled:true,wordRows:5,wordShare:20,wordLearning:{},testChatter:false,ownerName:'',ownerPronunciation:'',autoDismiss:true,bubbleSeconds:3,showJapanese:true,rate:.95,pitch:1.2,poolMode:'auto',activeKana:[],quiet:false,greetingsEnabled:true,welcomeEnabled:true,idleMinutes:15,showRomaji:true,showEnglish:true,fullness:80,happiness:70,affection:0,last:Date.now(),auto:true,volume:.6,learning:{},introDay:'',introCount:0,difficulty:'adaptive',quizLength:5,learningPoolSize:5,inviteInterval:120,pronounce:true,interval:60,voice:''};const originalSave=saveStore.read();let state={...defaults,...originalSave};state.studyFocus=normalizeStudyFocus(originalSave.studyFocus,Object.keys(originalSave).length===0);state.themePreferences=normalizeThemePrefs(originalSave.themePreferences);const contentRegistry=createContentRegistry();state.profile=profileVersionSupported(originalSave.profile)?normalizeProfile(originalSave.profile,originalSave):originalSave.profile;if(!Array.isArray(state.activeKana))state.activeKana=[];if(!state.voiceV05){state.rate=.95;state.pitch=1.2;state.voiceV05=true}state.rewards=prepareRewards(state.rewards);migrateLearning(state);normalizeStudyPreferences(state);state.friendship=normalizeFriendship(state.friendship,state);state.statistics=normalizeStatistics(state.statistics,state);state.milestones=normalizeMilestones(state.milestones,state);state.appearance=normalizeVisualForm(state.appearance);state.cosmetics=normalizeCosmetics(state.cosmetics);normalizeEffects(state);state.focus=normalizeFocus(state.focus);const effectsPlayer=createEffectsPlayer(window.AudioContext||window.webkitAudioContext);let friendToastTimer=0,expressionTimer=0,milestoneTimer=0;const clipPhrases=[...new Set([...friendshipPool({xp:700},'pet',petLines).map(l=>l[0]),...Object.values(TRAIT_INFO).filter(t=>t.pet).map(t=>t.pet[0]),'えへへ、ありがとう。'])];normalizeBehavior(state);const reactionPlayer=createReactionPlayer(window.Audio);reactionPlayer.preload(state.reactionClips);const clamp=x=>Math.max(0,Math.min(100,x));let replacingSave=false;function save(){if(replacingSave)return;if(!saveStore.write(state))$('notice').textContent='Saving unavailable in this browser.'}function tick(){const now=Date.now();state.fullness=clamp(state.fullness-Math.max(0,now-state.last)/3600000*4);state.last=now;rollover(state.rewards);render();renderRewards();save()}function render(){for(const k of ['fullness','happiness','affection']){$(k).value=state[k];$(k+'Value').textContent=Math.round(state[k])+'%'}renderFriendship();renderMood();renderStudyHome();if($('dailyWordDialog').open)renderDailyWord();renderStatistics();renderProfileAge()}let current=lines.together,unlocked=false,startupGreeting=null;let hideTimer=0,speechGeneration=0,speechWatchdog=0;let session=null;const synth=window.speechSynthesis;function voices(){return synth?synth.getVoices().filter(v=>v.lang.toLowerCase().startsWith('ja')):[]}function loadVoices(){const select=$('voice');select.replaceChildren(new Option('Automatic Japanese voice',''));for(const v of voices())select.add(new Option(v.name,v.voiceURI));select.value=state.voice;if(select.selectedIndex<0)select.selectedIndex=0}function speak(text=current[0],force=false,onStart=null,onEnd=null,queue=false){
 if(typeof text!=='string')text=current[0];
 if(state.quiet&&!force||!synth||!voices().length||state.volume===0){onStart?.();onEnd?.();if(!state.quiet&&state.volume>0&&(!synth||!voices().length))$('notice').textContent='No Japanese voice found. Install a Japanese speech voice in Windows or try another browser.';return}
 const u=new SpeechSynthesisUtterance(text);u.lang='ja-JP';u.voice=voices().find(v=>v.voiceURI===state.voice)||voices()[0];u.volume=state.volume;const isKana=kana.some(k=>k.char===text);u.rate=isKana?1:state.rate;u.pitch=isKana?1:state.pitch;
 u.onstart=()=>onStart?.();u.onend=()=>onEnd?.();u.onerror=e=>{if(!['canceled','interrupted'].includes(e.error)){onStart?.();onEnd?.();$('notice').textContent='Speech playback failed. Try replay.'}};if(!queue&&(synth.speaking||synth.pending))synth.cancel();synth.speak(u)
}
function ownerLine(line){if(!state.ownerName.trim())return line;const name=state.ownerName.trim();return [name+'、'+line[0],name+', '+line[1],name+', '+line[2],(state.ownerPronunciation.trim()||name)+'、'+line[0]]}
function hideBubble(){clearTimeout(hideTimer);document.querySelector('.bubble').classList.add('dismissed')}
function scheduleHide(){clearTimeout(hideTimer);if(state.autoDismiss)hideTimer=setTimeout(hideBubble,state.bubbleSeconds*1000)}
function say(line,queue=false,pronunciation=''){
 startupGreeting=null;
 const gen=queue?speechGeneration:++speechGeneration;clearTimeout(hideTimer);clearTimeout(speechWatchdog);const bubble=document.querySelector('.bubble');let shown=false;
 const show=()=>{if(gen!==speechGeneration||shown)return;shown=true;clearTimeout(hideTimer);current=line;['jp','romaji','english'].forEach((id,i)=>$(id).textContent=line[i]);applyTranslations();bubble.classList.remove('dismissed');if(!matchMedia('(prefers-reduced-motion: reduce)').matches)bubble.animate?.([{opacity:0,transform:'translateY(5px)'},{opacity:1,transform:'translateY(0)'}],{duration:150})};
 const finish=()=>{if(gen===speechGeneration&&current===line){clearTimeout(speechWatchdog);scheduleHide()}};show();
 if(state.auto&&unlocked&&!state.quiet){speechWatchdog=setTimeout(finish,20000);speak(line[3]||line[0],false,show,()=>{finish();if(pronunciation&&state.pronounce&&gen===speechGeneration)speak(pronunciation,false,null,null,true)},queue)}else{show();finish();if(pronunciation&&state.pronounce&&unlocked&&!state.quiet)speak(pronunciation)}
}

// Phase 9A: read-only daily vocabulary; does not modify any save or quiz records.
let displayedDailyWord=null;
function renderDailyWord(reset=false){
 const today=dailyWord();
 if(!today)return;
 if(reset||displayedDailyWord?.day!==today.day){
  displayedDailyWord=today;
  const w=today.word;
  $('dailyWordDate').textContent=today.day;
  $('dailyWordWritten').textContent=w.written;
  $('dailyWordReading').textContent=w.reading;
  $('dailyWordMeaning').textContent=w.meaning;
  $('dailyWordExample').textContent=w.example;
  $('dailyWordExampleReading').textContent=w.exampleReading;
  $('dailyWordTranslation').textContent=w.translation;
  $('dailyWordAnswer').hidden=true;$('dailyWordSaveStatus').textContent='';
  $('dailyWordReveal').textContent='Reveal meaning and example';
  $('dailyWordReveal').setAttribute('aria-expanded','false');
 }
 const audio=!!synth&&voices().length>0&&state.volume>0&&!state.quiet&&!state.focus.active;
 $('dailyWordListen').disabled=!audio;
 $('dailyWordExampleListen').disabled=!audio;
 $('dailyWordAudioNote').textContent=state.quiet||state.focus.active?'Audio paused during quiet or focus mode.':audio?'Listen to the word or example when you want.':'Japanese speech is unavailable or muted on this device.';
}
function commitPersonalWords(next){if(replacingSave)return false;const candidate={...state,personalWords:next};if(!saveStore.write(candidate))return false;state.personalWords=next;return true}
function personalAudioAvailable(){return !!synth&&voices().length>0&&state.volume>0&&!state.quiet&&!state.focus.active}
function initDailyWord(){
 $('dailyWordOpen').onclick=()=>{if(session||document.querySelector('dialog[open]'))return;renderDailyWord(true);$('dailyWordDialog').showModal()};
 $('dailyWordSave').onclick=()=>{renderDailyWord();try{const w=displayedDailyWord?.word;if(!w)throw Error('Daily word unavailable.');const next=addPersonalWord(state.personalWords,{written:w.written,reading:w.reading,meaning:w.meaning,note:w.example+' · '+w.translation});if(!commitPersonalWords(next))throw Error('Saving unavailable.');$('dailyWordSaveStatus').textContent='Saved to My words.'}catch(e){$('dailyWordSaveStatus').textContent=e.message}};
 $('dailyWordClose').onclick=()=>$('dailyWordDialog').close();
 $('dailyWordReveal').onclick=()=>{renderDailyWord();const reveal=$('dailyWordAnswer').hidden;$('dailyWordAnswer').hidden=!reveal;$('dailyWordReveal').textContent=reveal?'Hide meaning and example':'Reveal meaning and example';$('dailyWordReveal').setAttribute('aria-expanded',String(reveal))};
 $('dailyWordListen').onclick=()=>{renderDailyWord();if(!$('dailyWordListen').disabled&&displayedDailyWord)speak(displayedDailyWord.word.reading,true)};
 $('dailyWordExampleListen').onclick=()=>{renderDailyWord();if(!$('dailyWordExampleListen').disabled&&displayedDailyWord&&!$('dailyWordAnswer').hidden)speak(displayedDailyWord.word.exampleReading,true)};
}
initDailyWord();
 mountLearningPath(()=>state,()=>!session&&!document.querySelector('dialog[open]'),target=>{if(session||document.querySelector('dialog[open]'))return;if(target==='practice')$('practiceOpen').click();else if(target==='daily')$('dailyWordOpen').click();else{$('openNotebook').click();if($(target).hidden)$('notebookShowAll').click();$(target).click()}},()=>state.studyFocus);
 

let lastChatterJapanese='',lastTalk=Date.now();function talk(manual=false){if(session)return;if(manual===true){gainFriendship('talk',2);save()}const pool=friendshipPool(state.friendship,'chatter',chatter);const base=state.expressiveBehavior?contextualChatter(state,pool,lastChatterJapanese):pick(pool,current);const line=state.expressiveBehavior&&ambientMood(state)!=='hungry'&&ambientMood(state)!=='gentle'?characterLine('chatter',base,lastChatterJapanese):base;lastChatterJapanese=line[0];say(friendshipLevel(state.friendship)>=3?ownerLine(line):line);lastTalk=Date.now()}document.addEventListener('click',e=>{if(unlocked)return;unlocked=true;const arrival=startupGreeting;startupGreeting=null;if(!arrival||current!==arrival)return;const competing=e.target.closest('#pet, #feed, #talk, #speak, #test, #effectsPreview, #quietToggle, #endPractice, #dailyWordOpen, #dailyWordListen, #dailyWordExampleListen, #practiceOpen, #challengePlay, #challengeSlow, #desktopTalk, #desktopStudy');if(state.auto&&!state.quiet&&!competing)say(arrival);else scheduleHide()},{capture:true});$('pet').onclick=e=>{if(desktopPointerClick&&e?.detail>0){desktopPointerClick=false;return}if(desktopState?.mode==='icon'){if(!e||e.detail===0)requestDesktopMode(desktopState.preferredCompact||'compact');return}state.affection=clamp(state.affection+2);state.happiness=clamp(state.happiness+3);react('happy');gainFriendship('pet',1);playEffect('pet');showExpression('pet');petReaction();render();save()};$('feed').onclick=()=>{if(!session)startQuiz()};$('talk').onclick=()=>talk(true);$('speak').onclick=()=>{clearTimeout(hideTimer);speak(current[3]||current[0],true,null,scheduleHide)};$('test').onclick=()=>{if(session)return;say(ownerLine(greeting()));if(!state.auto||state.quiet)speak(current[3]||current[0],true)};$('settings').onclick=()=>{if(!$('settingsDialog').open)$('settingsDialog').showModal()};$('settingsClose').onclick=()=>{$('settingsDialog').close();renderStudyHome()};$('settingsDialog').onclose=()=>renderStudyHome();for(const k of ['auto','volume','interval','voice','difficulty','quizLength','learningPoolSize','inviteInterval','pronounce','greetingsEnabled','welcomeEnabled','idleMinutes','showRomaji','showEnglish','rate','pitch','autoDismiss','bubbleSeconds','showJapanese','ownerName','ownerPronunciation','testChatter']){const el=$(k);if(!el)continue;if((['auto','pronounce','greetingsEnabled','welcomeEnabled','showRomaji','showEnglish','autoDismiss','showJapanese','testChatter'].includes(k)))el.checked=state[k];else el.value=state[k];el.onchange=()=>{state[k]=(['auto','pronounce','greetingsEnabled','welcomeEnabled','showRomaji','showEnglish','autoDismiss','showJapanese','testChatter'].includes(k))?el.checked:(['voice','difficulty','ownerName','ownerPronunciation'].includes(k))?el.value:Math.max(Number(el.min),Math.min(Number(el.max),Number.isFinite(Number(el.value))?Number(el.value):Number(el.min)));updateVoiceReadouts();applyTranslations();if(k==='autoDismiss'||k==='bubbleSeconds')scheduleHide();if(k==='testChatter'||k==='interval')lastTalk=Date.now();save()}}if(synth){loadVoices();synth.addEventListener('voiceschanged',loadVoices)}let hiddenAt=0;document.addEventListener('visibilitychange',()=>{if(document.hidden){stopModMedia();hiddenAt=Date.now();tick()}else{tick();if(!state.focus.active&&!session&&!state.quiet&&state.welcomeEnabled&&hiddenAt&&Date.now()-hiddenAt>=state.idleMinutes*60000){say(ownerLine(characterArrival(pick(friendshipPool(state.friendship,'back',returnLines),current))));lastTalk=Date.now()}hiddenAt=0}});setInterval(()=>{tick();checkCommitments();if(!state.focus.active&&!document.hidden&&!session&&!state.quiet&&!document.querySelector('dialog[open]')){if(state.greetingsEnabled&&period()!==lastPeriod){lastPeriod=period();say(ownerLine(characterArrival(greeting())));lastTalk=Date.now()}else if(state.inviteInterval>0&&Date.now()-lastInvite>=state.inviteInterval*60000&&(state.fullness<50||(eligibleKana(state).some(k=>state.learning[k.char]?.due<=Date.now())||eligibleWords(state).some(w=>state.wordLearning[w.char]?.due<=Date.now()))))invite();else if(!state.testChatter&&state.interval>0&&Date.now()-lastTalk>=state.interval*60000)talk()}},30000);tick();
let lastInvite=Date.now(),lastPeriod=period();
const panel=$('quiz'),actions=$('quizActions'),card=$('quizCard');
function button(label,action,parent=panel){const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=action;parent.append(b);return b}
function resetPanel(){if(window.miguruDesktop)syncQuizAlert();if(window.miguruDesktop&&desktopState&&desktopState.mode!=='full'&&!(desktopState.mode==='icon'&&session?.phase==='invite'))requestDesktopMode('full');card.hidden=false;card.classList.remove('invitation');$('studyHome').hidden=true;renderRoundProgress();card.classList.remove('discovery','completed');panel.replaceChildren();actions.replaceChildren();panel.hidden=false;$('quizPrompt').replaceChildren();$('quizPrompt').classList.remove('word-english');$('quizFeedback').textContent='';$('quizFeedback').className='';$('masteryReward').hidden=true;$('endPractice').hidden=false}
function endQuiz(){session=null;if(window.miguruDesktop)syncQuizAlert();state.rewards.active=false;save();card.hidden=true;panel.replaceChildren();actions.replaceChildren();renderStudyHome();lastTalk=Date.now();say(lines.thanks);if(!document.querySelector('dialog[open]'))$('feed').focus()}
$('endPractice').onclick=()=>{if(session?.questions&&!session.manual&&!session.completed)recordStrike('abandon');endQuiz();};
function invite(commitment=null){if(session||state.focus.active)return;lastInvite=Date.now();session={phase:'invite',commitment};resetPanel();card.classList.add('invitation');$('quizCount').textContent='Japanese practice';$('quizInstruction').textContent=commitment?'Committed quiz · start by '+new Date(state.rewards.pending?.deadline||Date.now()).toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'}):'Would you like to study?';$('quizPrompt').textContent='';$('endPractice').hidden=true;say(['おなかすいた！','Onaka suita!','Shall we practise Japanese?']);button('Let’s study!',startQuiz,actions);button('Maybe later',()=>{if(session?.commitment){recordStrike('missed');state.rewards.pending=null;save()}endQuiz();say(['またあとでね！','Mata atode ne!','Maybe later!'])},actions)}
function startQuiz(){if(session?.questions&&!session.completed)return;if(session?.commitment&&state.rewards.pending&&Date.now()>=state.rewards.pending.deadline){checkCommitments();return}if(session?.commitment){state.rewards.pending=null;save()}const questions=studyQuestions(state,buildQuiz);const wordChoices={};for(const w of questions.filter(k=>k.kind==='word'))wordChoices[w.char]=Object.fromEntries(QUIZ_TYPES.map(t=>[t,wordOptions(state,w,t)]));save();session={questions,wordChoices,index:0,correct:0,food:0,answered:false,gains:0,mastered:0,discoveries:0};if(!questions.length){endQuiz();$('studyHint').textContent='No questions available yet. Check your notebook selection or return when a review is due.';say(['またあとでね！','Mata atode ne!','No reviews available yet. Try again soon or expand your notebook selection.']);return}state.rewards.active=true;save();question()}
function optionButton(label,correct){const round=session,index=round.index;const b=button(label,()=>{if(session===round&&round.index===index&&!round.answered&&!round.introducing)answer(correct,b)});b.dataset.answer=correct?'yes':'no';b.classList.add('quiz-option');b.setAttribute('aria-keyshortcuts',String(panel.children.length));return b}
function question(){
 const round=session,index=round.index,k=round.questions[index],isWord=k.kind==='word';session.answered=false;resetPanel();
 const prompt=$('quizPrompt');prompt.replaceChildren();prompt.textContent='';
 const r=(isWord?state.wordLearning:state.learning)[k.char]||{level:0};
 session.introducing=false;
 if(!session.manual&&!r.introduced&&!r.right&&!r.wrong){showDiscovery(k,r);return}
 const mode=state.difficulty,audioAvailable=!!synth&&voices().length>0&&state.volume>0;
 const format=session.manual?'character':chooseFormat(state,session.index,audioAvailable);
 prompt.classList.toggle('word-english',isWord&&format==='english');
 $('quizCount').textContent='Question '+(session.index+1)+' of '+session.questions.length;
 const instruction=$('quizInstruction');
 function choose(labels,correct){for(const label of labels)optionButton(label,label===correct)}
 if(format==='sound'){
   instruction.textContent=isWord?'Listen. Which word did you hear?':'Listen. Which kana did you hear?';
   const replay=button('♫  Play sound',()=>speak(k.char,true),prompt);replay.className='quiz-listen';replay.setAttribute('aria-label','Play Japanese question audio');
   if(isWord)choose(session.wordChoices[k.char].sound,k.char);
   else choose(options(k).filter(x=>!(k.sound==='o'&&x==='wo')).map(sound=>kana.find(x=>x.script===k.script&&x.sound===sound).char),k.char);
   // No answer text or translations before a listening answer. Stop prior dialogue.
   ++speechGeneration;hideBubble();if(!state.quiet&&unlocked)speak(k.char,true);
 }else if(format==='english'){
   instruction.textContent=isWord?'Choose the Japanese word':'Choose the matching kana';
   prompt.textContent=isWord?k.meaning:k.sound;
   if(isWord)choose(session.wordChoices[k.char].english,k.char);
   else choose(options(k).map(sound=>kana.find(x=>x.script===k.script&&x.sound===sound).char),k.char);
 }else if(isWord){
   instruction.textContent='What does this word mean?';prompt.textContent=k.char;choose(session.wordChoices[k.char].character,k.meaning);
 }else{
   const reverse=mode==='hard'&&session.index%2===1&&session.manual;
   const typed=mode==='normal'||mode==='hard'||(mode==='adaptive'&&r.level>=4);
   prompt.textContent=reverse?k.sound:k.char;
   instruction.textContent=reverse?'Choose the matching kana':'What sound does this make?';
   if(reverse)choose(options(k).map(sound=>kana.find(x=>x.script===k.script&&x.sound===sound).char),k.char);
   else if(typed){const form=document.createElement('form');const input=document.createElement('input');input.placeholder='Type romaji';input.required=true;input.autocomplete='off';input.setAttribute('aria-label','Romaji answer');const submit=document.createElement('button');submit.textContent='Answer';form.append(input,submit);form.onsubmit=e=>{e.preventDefault();if(session===round&&round.index===index&&!round.answered&&input.value.trim())answer(matches(k,input.value),input)};panel.append(form);input.focus()}
   else choose(options(k),k.sound);
 }
 if(!audioAvailable&&!session.manual&&state.quizPreset==='custom'&&state.quizTypes.length===1&&state.quizTypes[0]==='sound')instruction.textContent+=' · Audio unavailable; using character match.';
 if(format==='sound')prompt.firstElementChild?.focus();else if(panel.querySelectorAll('.quiz-option').length)panel.firstElementChild?.focus();
}
function answer(ok,selected){if(!session||session.answered||session.introducing)return;session.answered=true;renderRoundProgress();const k=session.questions[session.index],record=(k.kind==='word'?state.wordLearning:state.learning)[k.char];const oldLevel=record?.level??0;if(!session.manual){if(k.kind==='word')gradeWord(state,k,ok);else grade(state,k,ok)}const newLevel=record?.level??oldLevel;if(!session.manual&&newLevel>oldLevel){session.gains=(session.gains||0)+1;if(newLevel===MASTERY_MAX)session.mastered=(session.mastered||0)+1}react(ok?'happy':'gentle');showExpression(ok?'correct':'encourage');if(ok)session.correct++;else if(!session.manual)recordStrike('wrong');const before=state.fullness;state.fullness=clamp(before+(ok?10:3));const gainedFood=state.fullness-before;session.food+=gainedFood;if(session.index===session.questions.length-1){session.completed=true;state.rewards.active=false;if(!session.manual){session.bondGain=gainFriendship('study',session.questions.length*2);recordCompletedQuiz(state.statistics,session.questions.length,session.correct)}rollover(state.rewards);const firstDaily=!state.rewards.quizDone;session.points=session.manual?0:award(state.rewards,session.correct);renderRewards();if(!session.manual&&firstDaily&&state.rewards.quizDone)celebrateDaily()}state.happiness=clamp(state.happiness+2);const earned=session.manual?[]:checkMilestones(false);playEffect(earned.length?'achievement':!ok?'gentle':newLevel>oldLevel?(newLevel===MASTERY_MAX?'mastered':'mastery'):'correct');render();save();showStudyReward(ok,gainedFood);showMasteryReward(k,oldLevel,newLevel,ok);for(const b of panel.querySelectorAll('button,input'))b.disabled=true;for(const b of panel.querySelectorAll('.quiz-option')){if(b.dataset.answer==='yes'){b.classList.add('correct-answer');b.textContent+=' ✓'}else if(b===selected){b.classList.add('wrong-answer');b.textContent+=' ×'}}if(selected?.tagName==='INPUT')selected.classList.add(ok?'correct-answer':'wrong-answer');const f=$('quizFeedback');f.className=ok?'good':'retry';f.textContent=(ok?'✓ Correct!':'Not quite — keep going!')+' · '+k.char+' = '+k.sound+(k.kind==='word'?' · '+k.meaning:'');say(characterLine(ok?'correct':'encourage',ok?['すごい！','Sugoi!','Amazing!']:['だいじょうぶ！','Daijōbu!','It’s okay!']),false,k.char);button('Replay sound',()=>speak(k.char,true),actions);const answeredSession=session,answeredIndex=session.index;button(session.index+1===session.questions.length?'Finish':'Next',()=>{if(session!==answeredSession||session.index!==answeredIndex||!session.answered)return;session.index++;if(session.index===session.questions.length){resetPanel();showCompletion();say(ownerLine(pick(friendshipPool(state.friendship,'study',[['ごちそうさま！','Gochisōsama!','Thank you for the meal!']]),current)));if(!session.manual)button('Study again',()=>{if(session===answeredSession&&session.completed)startQuiz()},actions);button('Done',()=>{if(session===answeredSession)endQuiz()},actions)}else question()},actions);actions.children[actions.children.length-1]?.focus()}
const grammarNotebook=mountGrammar(()=>state.grammarProgress,next=>{if(replacingSave)return false;const candidate={...state,grammarProgress:next};if(!saveStore.write(candidate))return false;state.grammarProgress=next;return true},text=>speak(text,true),personalAudioAvailable);
const kanjiNotebook=mountKanji(()=>state.kanjiProgress,next=>{if(replacingSave)return false;const candidate={...state,kanjiProgress:next};if(!saveStore.write(candidate))return false;state.kanjiProgress=next;return true},text=>speak(text,true),personalAudioAvailable);
const personalNotebook=mountPersonalWords(()=>state.personalWords,commitPersonalWords,text=>speak(text,true),personalAudioAvailable);
mountNotebook(()=>state,text=>speak(text,true),k=>{if(session){$('notice').textContent='Finish your current quiz first.';return false}session={questions:[k],index:0,correct:0,food:0,answered:false,manual:true};state.rewards.active=false;save();question();return true},save,personalNotebook,kanjiNotebook,grammarNotebook);
$('exportSave').onclick=()=>{tick();const blob=new Blob([saveStore.backup(state)],{type:'application/json'});const url=URL.createObjectURL(blob);const link=document.createElement('a');link.href=url;link.download='miguru-save.json';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};
$('importSave').onchange=async()=>{const file=$('importSave').files[0];if(!file)return;try{if(file.size>2000000)throw Error('File too large');const data=JSON.parse(await file.text());if(data.format!=='miguru'||data.version!==1||!data.state||typeof data.state.learning!=='object'||!data.state.learning||Array.isArray(data.state.learning))throw Error('Invalid save');const src=data.state;if(!profileVersionSupported(src.profile))throw Error('Unsupported companion profile version; use a newer Miguru version.');const next={...defaults,learning:{}};for(const k of ['fullness','happiness','affection','volume','last','interval','quizLength','learningPoolSize','inviteInterval','introCount','idleMinutes','rate','pitch','bubbleSeconds']){const limits={fullness:[0,100],happiness:[0,100],affection:[0,100],volume:[0,1],last:[0,Date.now()],interval:[0,1440],idleMinutes:[1,120],rate:[.5,1.5],pitch:[.5,2],bubbleSeconds:[1,30],quizLength:[1,20],learningPoolSize:[1,20],inviteInterval:[0,1440],introCount:[0,92]};if(Number.isFinite(src[k]))next[k]=Math.max(limits[k][0],Math.min(limits[k][1],src[k]))}for(const k of ['quizLength','learningPoolSize','inviteInterval','introCount'])next[k]=Math.floor(next[k]);for(const k of ['auto','pronounce','quiet','greetingsEnabled','welcomeEnabled','showRomaji','showEnglish','autoDismiss','showJapanese','testChatter'])if(typeof src[k]==='boolean')next[k]=src[k];for(const k of ['voice','introDay'])if(typeof src[k]==='string')next[k]=src[k].slice(0,300);next.ownerName=typeof src.ownerName==='string'?src.ownerName.slice(0,60):'';next.ownerPronunciation=typeof src.ownerPronunciation==='string'?src.ownerPronunciation.slice(0,80):'';next.rewards=prepareRewards(src.rewards);if(state.rewards.testCredit)next.rewards.testCredit=true;next.rewards.pending=null;next.rewards.active=false;next.voiceV05=true;next.studyFocus=normalizeStudyFocus(src.studyFocus);next.poolMode=src.poolMode==='custom'?'custom':'auto';next.activeKana=Array.isArray(src.activeKana)?[...new Set(src.activeKana.filter(ch=>kana.some(k=>k.char===ch)))]:[];if(['easy','normal','hard','adaptive'].includes(src.difficulty))next.difficulty=src.difficulty;for(const k of kana){const r=src.learning[k.char];if(!r)continue;if(!Number.isInteger(r.level)||r.level<0||r.level>(src.learningSchema===LEARNING_SCHEMA?MASTERY_MAX:6)||!Number.isFinite(r.due)||r.due<0||r.due>8640000000000000||!Number.isSafeInteger(r.right)||r.right<0||!Number.isSafeInteger(r.wrong)||r.wrong<0)throw Error('Invalid kana record');next.learning[k.char]={level:r.level,due:r.due,right:r.right,wrong:r.wrong,lastWrong:r.lastWrong===true,introduced:r.introduced===true,history:Array.isArray(r.history)?r.history.filter(x=>x&&typeof x.ok==='boolean'&&Number.isFinite(x.at)&&x.at>=0&&x.at<=Date.now()).slice(-200).map(x=>({at:x.at,ok:x.ok})):[]}}next.learningSchema=src.learningSchema===LEARNING_SCHEMA?LEARNING_SCHEMA:1;migrateLearning(next);for(const k of ['quizPreset','quizTypes','progressionPreset','shortWordsEnabled','wordRows','wordShare','excludedWords'])if(Object.prototype.hasOwnProperty.call(src,k))next[k]=src[k];normalizeStudyPreferences(next);next.wordLearning={};for(const w of shortWords){const r=src.wordLearning?.[w.char];if(!r)continue;if(!Number.isInteger(r.level)||r.level<0||r.level>MASTERY_MAX||!Number.isFinite(r.due)||r.due<0||r.due>8640000000000000||!Number.isSafeInteger(r.right)||r.right<0||!Number.isSafeInteger(r.wrong)||r.wrong<0)throw Error('Invalid word record');next.wordLearning[w.char]={level:r.level,due:r.due,right:r.right,wrong:r.wrong,lastWrong:r.lastWrong===true,introduced:r.introduced===true,history:Array.isArray(r.history)?r.history.filter(x=>x&&typeof x.ok==='boolean'&&Number.isFinite(x.at)&&x.at>=0&&x.at<=Date.now()).slice(-200).map(x=>({at:x.at,ok:x.ok})):[]}}if(src.personalWords!==undefined)next.personalWords=normalizePersonalWords(src.personalWords);if(src.kanjiProgress!==undefined)next.kanjiProgress=normalizeKanjiProgress(src.kanjiProgress);if(src.grammarProgress!==undefined)next.grammarProgress=normalizeGrammarProgress(src.grammarProgress);next.friendship=normalizeFriendship(src.friendship,next);next.statistics=normalizeStatistics(src.statistics,next);next.milestones=normalizeMilestones(src.milestones,next);next.appearance=normalizeVisualForm(src.appearance);next.cosmetics=normalizeCosmetics(src.cosmetics);next.effectsEnabled=src.effectsEnabled;next.effectsVolume=src.effectsVolume;normalizeEffects(next);next.focus=normalizeFocus(src.focus);next.focus.active=null;next.profile=normalizeProfile(src.profile,src);next.themePreferences=normalizeThemePrefs(state.themePreferences);next.expressiveBehavior=src.expressiveBehavior!==false;next.reactionVoiceMode=src.reactionVoiceMode;next.reactionClips=src.reactionClips;normalizeBehavior(next);if(!confirm('Replace your current Miguru progress with this backup?'))return;if(!saveStore.write(next))throw Error('Save storage unavailable');replacingSave=true;location.reload()}catch(e){$('notice').textContent='Import failed: '+e.message}finally{$('importSave').value=''}};

function applyTranslations(){$('jp').hidden=!state.showJapanese;$('romaji').hidden=!state.showRomaji;$('english').hidden=!state.showEnglish;$('dismiss').hidden=state.autoDismiss;}
function react(mood){const pet=$('pet');pet.dataset.mood=mood;if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;modMotion?.cancel?.();modMotion=null;const custom=state.expressiveBehavior?selectedMedia(modRecord.library,state.profile,'animation')?.motions[mood]:null;if(custom){modMotion=pet.animate?.(custom.frames.map(([x,y])=>({scale:x+' '+y})),{duration:custom.duration});return}const motion=state.expressiveBehavior?personalityMotion(state.profile,availableModPersonalities()):{bounce:1,pace:1};pet.animate?.([{scale:'1'},{scale:mood==='happy'?(1+.13*motion.bounce)+' '+(1-.08*motion.bounce):'.96 1.03'},{scale:'1'}],{duration:300*motion.pace});}
function updateQuiet(){const b=$('quietToggle');b.textContent=state.quiet?'Quiet mode: on':'Quiet mode';b.setAttribute('aria-pressed',String(state.quiet));}
$('quietToggle').onclick=()=>{state.quiet=!state.quiet;if(state.quiet){startupGreeting=null;effectsPlayer.stop();reactionPlayer.stop();++speechGeneration;synth?.cancel();hideBubble();$('petReactions').replaceChildren();}else{lastTalk=Date.now();lastInvite=Date.now()}updateQuiet();save()};
$('dismiss').onclick=()=>{{++speechGeneration;hideBubble();synth?.cancel()}};
$('askOpen').onclick=()=>$('askDialog').showModal();
$('askClose').onclick=()=>$('askDialog').close();
$('askForm').onsubmit=e=>{e.preventDefault();const q=$('askText').value.trim();if(q)window.open('https://chatgpt.com/?q='+encodeURIComponent(q),'_blank','noopener,noreferrer')};
$('askCopy').onclick=async()=>{const q=$('askText').value.trim();if(!q)return;try{await navigator.clipboard.writeText(q);$('askCopy').textContent='Copied!'}catch{$('askText').select();$('askCopy').textContent='Select and copy manually'}};
updateQuiet();applyTranslations();updateVoiceReadouts();

function updateVoiceReadouts(){$('rateRead').textContent=Number(state.rate).toFixed(2)+'×';$('pitchRead').textContent=Number(state.pitch).toFixed(2)}

function renderRewards(){
 const r=state.rewards;rollover(r);$('pointBalance').textContent=r.balance+' points';$('dailyPoints').textContent=r.earned+' / '+DAILY_CAP+' earned today';$('dailyProgress').value=r.earned;$('strikeDots').textContent='●'.repeat(r.strikes)+'○'.repeat(STRIKE_LIMIT-r.strikes);$('strikeDots').setAttribute('aria-label',r.strikes+' of '+STRIKE_LIMIT+' tallies');$('strikeCycles').textContent=r.cycles+' completed tally cycles';renderAppearance();renderAchievements();if($('shopDialog').open&&(!$('shopPanel').hidden||!$('collectionPanel').hidden))renderShop();
}
function recordStrike(reason){const result=strike(state.rewards,reason);if(result?.reset)$('notice').textContent='Five tallies reached. Counter reset — no consequence yet.';renderRewards();save()}
function checkCommitments(){
 const r=state.rewards,now=Date.now();
 if(state.focus.active)return;
 if(r.pending&&now>=r.pending.deadline){const id=r.pending.id;r.pending=null;recordStrike('missed');if(session?.commitment===id){endQuiz();say(['またあとでね！','Mata atode ne!','The committed quiz expired.'])}save()}
 if(document.hidden||state.quiet||session||document.querySelector('dialog[open]'))return;
 if(r.pending){invite(r.pending.id);return}
 const id=dueCommitment(r);if(id){markHandled(r,id);r.pending={id,deadline:now+GRACE_MINUTES*60000};save();invite(id)}
}
function renderCommitments(){const list=$('commitTimes');list.replaceChildren();for(const time of state.rewards.times){const b=document.createElement('button');b.type='button';b.textContent=time+' ×';b.title='Remove '+time;b.onclick=()=>{state.rewards.times=state.rewards.times.filter(t=>t!==time);if(state.rewards.pending?.id.endsWith(' '+time)){state.rewards.pending=null;if(session?.commitment){session.commitment=null; $('quizInstruction').textContent='Would you like to study?'}}save();renderCommitments()};list.append(b)}if(!state.rewards.times.length)list.textContent='No daily commitments selected.'}
$('addCommit').onclick=()=>{const t=$('commitTime').value;if(!/^([01]\d|2[0-3]):[0-5]\d$/.test(t))return;state.rewards.times=[...new Set([...state.rewards.times,t])].sort().slice(0,24);save();renderCommitments()};
for(const [id,k] of [['strikeWrong','wrong'],['strikeAbandon','abandon'],['strikeMissed','missed']]){$(id).checked=state.rewards[k];$(id).onchange=()=>{state.rewards[k]=$(id).checked;save()}}
function renderShop(){
 const r=state.rewards,list=$('shopItems'),owned=$('ownedItems'),worn=equippedItems(r),shopFilter=$('shopFilter').value||'all',collectionFilter=$('collectionFilter').value||'all';
 const known=r.owned.filter(id=>id!==r.pendingReveal?.id);
 $('shopBalance').textContent=r.balance+' pts';
 $('collectionCount').textContent=known.length+' / '+ITEMS.length+' collected';
 $('collectionProgress').max=ITEMS.length;$('collectionProgress').value=known.length;
 $('collectionEquippedName').textContent=worn.length?worn.length+' / '+EQUIPMENT_SLOTS.length+' slots equipped':'No accessory equipped';
 const signature=JSON.stringify([r.balance,r.owned,r.equipment,r.pendingReveal,shopFilter,collectionFilter]);
 if(list.dataset.signature===signature)return;list.dataset.signature=signature;
 list.replaceChildren();owned.replaceChildren();$('equipmentSlots').replaceChildren();
 for(const slot of EQUIPMENT_SLOTS){
   const item=worn.find(i=>i.slot===slot),box=document.createElement('div');box.className='equipment-slot';
   const label=document.createElement('small');label.textContent=slot[0].toUpperCase()+slot.slice(1);
   const value=document.createElement('strong');value.textContent=item?item.icon+' '+item.name:'Empty';
   const button=document.createElement('button');button.type='button';button.textContent='Remove';button.hidden=!item;button.disabled=!!r.pendingReveal;
   button.onclick=()=>{if(item&&r.equipment?.[slot]===item.id&&equipItem(r,item.id,true)){save();renderRewards()}};
   box.append(label,value,button);$('equipmentSlots').append(box);
 }
 function tile(parent,item,label,action,disabled,classes=''){
   const tile=document.createElement('div');tile.className='treasure-tile '+classes;
   tile.dataset.item=item.id||'chest';if(item.rarity)tile.dataset.rarity=item.rarity;
   const icon=document.createElement('span');icon.className='treasure-icon';icon.textContent=item.icon;
   const name=document.createElement('strong');name.textContent=item.name;
   const b=document.createElement('button');b.type='button';b.textContent=label;b.disabled=disabled;b.onclick=action;
   tile.append(icon,name,b);
   if(item.rarity){const meta=document.createElement('small');meta.className='treasure-meta';meta.textContent=item.rarity[0].toUpperCase()+item.rarity.slice(1)+' · '+item.slot;tile.append(meta)}
   parent.append(tile);return tile;
 }
 for(const item of ITEMS.filter(i=>shopFilter==='all'||i.slot===shopFilter)){
   const has=known.includes(item.id);
   tile(list,item,has?'Collected':item.price+' pts',()=>purchaseShopItem(item.id),r.owned.includes(item.id)||r.balance<item.price||!!r.pendingReveal,has?'collected':'');
 }
 const complete=r.owned.length===ITEMS.length;
 const chest=tile(list,{name:'Mystery chest',icon:'🎁'},complete?'Collection complete':CHEST_PRICE+' pts',()=>purchaseShopItem('chest'),complete||r.balance<CHEST_PRICE||!!r.pendingReveal,'chest-tile');
 const note=document.createElement('small');note.className='chest-note';
 note.textContent=complete?'All treasures collected!':'No duplicates · '+chestOdds(r).map(t=>t.rarity+' '+(Math.round(t.probability*1000)/10)+'%').join(' · ');chest.append(note);
 for(const item of ITEMS.filter(i=>collectionFilter==='all'||(collectionFilter==='owned'?known.includes(i.id):i.slot===collectionFilter))){
   const has=known.includes(item.id),on=r.equipment?.[item.slot]===item.id;
   tile(owned,item,!has?'Locked':on?'Remove':'Equip',()=>{if(equipItem(r,item.id,true)){save();renderRewards()}},!has||!!r.pendingReveal,(!has?'locked':on?'equipped':'collected'));
 }
 if(!owned.children.length){const note=document.createElement('p');note.textContent='No accessories in this view yet.';owned.append(note)}
}
$('shopFilter').onchange=renderShop;$('collectionFilter').onchange=renderShop;
function purchaseShopItem(id){
 if(state.rewards.pendingReveal)return;
 const result=purchaseReward(state.rewards,id);
 if(result.error){$('shopNotice').textContent=result.error;return}
 // Commit the purchase and pending reveal together before animation starts.
 save();$('shopNotice').textContent='';renderRewards();showShopReveal(false,true);
}
function openShop(){
 if(!$('shopDialog').open)$('shopDialog').showModal();
 if(state.rewards.pendingReveal)showShopReveal(false);else shopView(false);
}
$('shopOpen').onclick=openShop;$('shopClose').onclick=()=>{$('shopDialog').close();stopRevealFeedback()};$('shopDialog').onclose=()=>{if(!$('shopDialog').open)stopRevealFeedback()};
if(state.rewards.active){state.rewards.active=false;recordStrike('abandon')}
renderCommitments();renderRewards();checkCommitments();


let lastPetLine=null,petReactionIndex=0;
function petReaction(){
 const pool=friendshipPool(state.friendship,'pet',petLines);const recorded=pool.filter(l=>state.reactionClips[l[0]]);const base=pick(recorded.length&&window.Audio?recorded:pool,lastPetLine);const line=recorded.length&&window.Audio?base:characterLine('pet',base,lastPetLine?.[0]);lastPetLine=line;
 const layer=$('petReactions'),b=document.createElement('div');b.className='pet-reaction';b.setAttribute('role','status');
 const index=petReactionIndex++;const slot=index%6;
 b.style.setProperty('--rx',([27,73,43,62,18,82][slot])+'%');b.style.setProperty('--ry',([38,70,8,102,100,5][slot])+'px');
 for(const [i,enabled] of [state.showJapanese,state.showRomaji,state.showEnglish].entries()){if(!enabled)continue;const t=document.createElement(i===0?'strong':'span');t.textContent=line[i];if(i===0)t.lang='ja';b.append(t)}
 if(!state.autoDismiss){const close=document.createElement('button');close.type='button';close.className='pet-reaction-close';close.textContent='×';close.setAttribute('aria-label','Dismiss reaction');close.onclick=()=>b.remove();b.append(close)}
 if(state.showJapanese||state.showRomaji||state.showEnglish){while(layer.children.length>=12)layer.firstElementChild.remove();layer.append(b);if(state.autoDismiss)setTimeout(()=>{b.classList.add('fading');setTimeout(()=>b.remove(),180)},state.bubbleSeconds*1000)}
 // Keep each click's utterance, but never wait for speech to display the text.
 if(state.auto&&unlocked&&!state.quiet){const fallback=()=>{if(state.auto&&!state.quiet)speak(line[0],false,null,null,state.reactionVoiceMode==='queue')};if(!reactionPlayer.play(line[0],{...mediaVoiceClips(modRecord.library,state.profile),...state.reactionClips},state.volume,state.rate,fallback))fallback()}
}

/* Development tools and achievements: initialise after the core app is ready.
   Do not change the normal chatter/care scheduler or award limits. */
function renderAchievements(){
 const circle=$('dailyAchievement');if(!circle)return;
 const done=state.rewards.quizDone===true;
 circle.classList.toggle('done',done);
 circle.setAttribute('aria-label',done?'Daily quiz completed':'Daily quiz not yet completed');
 $('dailyTick').textContent=done?'✓':'';
 $('achievementMark').classList.toggle('done',done);
 $('achievementMark').textContent=done?'✓':'';
 $('achievementCount').textContent=(done?'1':'0')+'/1 daily achievements';
 $('achievementDescription').textContent=done?'Completed today!':'Complete one standard quiz today.';if($('shopDialog').open&&!$('achievementPanel').hidden)renderMilestones();
}
function celebrateDaily(){
 const toast=$('dailyToast');if(!toast)return;
 toast.hidden=false;
 setTimeout(()=>{toast.hidden=true},3500);
}
function shopView(view=false){
 if(state.rewards.pendingReveal&&view!=='reveal'){showShopReveal(false);return}
 const name=view===true?'achievement':view==='collection'?'collection':view==='reveal'?'reveal':'shop';
 for(const [panel,type] of [['shopPanel','shop'],['collectionPanel','collection'],['achievementPanel','achievement'],['revealPanel','reveal']])$(panel).hidden=name!==type;
 $('shopTabs').hidden=name==='reveal';
 for(const [tab,type] of [['shopTab','shop'],['collectionTab','collection'],['achievementTab','achievement']])$(tab).setAttribute('aria-pressed',String(name===type));
 if(name==='achievement')renderAchievements();else if(name!=='reveal')renderShop();if(name!=='collection')$('collectionMilestone').hidden=true;
}
function initDevelopmentFeatures(){
 if($('dailyAchievement'))$('dailyAchievement').onclick=()=>{$('shopDialog').showModal();shopView(true)};
 if($('shopTab'))$('shopTab').onclick=()=>shopView(false);
 if($('achievementTab'))$('achievementTab').onclick=()=>shopView(true);
 const testMode=new URLSearchParams(window.location.search).get('test')==='1';
 if(testMode){
   const credit=grantTestCredit(state.rewards);
   if(!String(state.ownerName||'').trim()){state.ownerName='Riku';state.ownerPronunciation='リク';$('ownerName').value=state.ownerName;$('ownerPronunciation').value=state.ownerPronunciation;}
   state.testChatter=true;state.quiet=false;state.auto=true;
   state.rewards.wrong=state.rewards.abandon=state.rewards.missed=false;
   for(const id of ['strikeWrong','strikeAbandon','strikeMissed'])$(id).checked=false;
   if($('testChatter'))$('testChatter').checked=true;
   $('auto').checked=true;updateQuiet();lastTalk=Date.now();
   if(credit)$('notice').textContent='Development test credit: +1,000 points.';
 }
 renderRewards();save();
 // Independent test clock; regular chatter, care and commitment timers stay intact.
 setInterval(()=>{
   if(!state.testChatter||state.focus.active||document.hidden||session||state.quiet||document.querySelector('dialog[open]'))return;
   if(Date.now()-lastTalk>=10000&&!synth?.speaking&&!synth?.pending)talk();
 },1000);
}
initDevelopmentFeatures();

function initStudyPreferences(){
 const fields=[['quizTypeCharacter','character'],['quizTypeSound','sound'],['quizTypeEnglish','english']];
 function renderSettings(){
   const custom=state.quizPreset==='custom',progressCustom=state.progressionPreset==='custom';
   $('quizPreset').value=state.quizPreset;$('progressionPreset').value=state.progressionPreset;
   for(const [id,type] of fields){$(id).checked=custom?state.quizTypes.includes(type):true;$(id).disabled=!custom}
   $('shortWordsEnabled').checked=progressCustom?state.shortWordsEnabled:true;$('shortWordsEnabled').disabled=!progressCustom;
   $('wordRows').value=progressCustom?state.wordRows:5;$('wordShare').value=progressCustom?state.wordShare:20;
   $('wordRows').disabled=!progressCustom||!state.shortWordsEnabled;$('wordShare').disabled=!progressCustom||!state.shortWordsEnabled;
   $('quizTypeHelp').textContent=custom?'Select at least one quiz type. If audio is unavailable, listening is skipped.':'Classic mixes all three types when Japanese audio is available.';
   const enabled=!progressCustom||state.shortWordsEnabled,rows=progressCustom?state.wordRows:5,share=progressCustom?state.wordShare:20;
   $('wordProgressHelp').textContent=enabled?'Short words unlock after '+rows+' row'+(rows===1?'':'s')+' reach 50% (per alphabet). Target '+share+'% of quiz questions. Only familiar, selected kana.':'Short-word questions are disabled.';
 }
 function update(){normalizeStudyPreferences(state);renderSettings();save()}
 $('quizPreset').onchange=()=>{state.quizPreset=$('quizPreset').value;update()};
 for(const [id,type] of fields)$(id).onchange=()=>{if(state.quizPreset!=='custom')return;const selected=fields.filter(([key])=>$(key).checked).map(([,t])=>t);if(!selected.length){$(id).checked=true;return}state.quizTypes=selected;update()};
 $('progressionPreset').onchange=()=>{state.progressionPreset=$('progressionPreset').value;update()};
 $('shortWordsEnabled').onchange=()=>{state.shortWordsEnabled=$('shortWordsEnabled').checked;update()};
 for(const id of ['wordRows','wordShare'])$(id).onchange=()=>{state[id]=Math.round(Number($(id).value));update()};
 renderSettings();
}
initStudyPreferences();

/* V0.6.7 — learning discovery and truthful, gentle reward feedback. */
function showDiscovery(k,record){
 const activeSession=session,activeIndex=session.index;
 session.introducing=true;card.classList.add('discovery');playEffect('discovery');
 $('quizCount').textContent='New '+(k.kind==='word'?'word':'character')+' · '+(session.index+1)+' of '+session.questions.length;
 $('quizInstruction').textContent='Let’s learn this together!';
 $('quizPrompt').textContent=k.char;
 const info=document.createElement('div');info.className='discovery-info';
 const sound=document.createElement('strong');sound.textContent=k.sound;
 const meaning=document.createElement('span');meaning.textContent=k.kind==='word'?k.meaning:'Remember this sound';
 info.append(sound,meaning);panel.append(info);
 $('quizFeedback').textContent='Take your time. This preview is not scored.';
 button('Listen',()=>speak(k.char,true),actions);
 button('Ready',()=>{
   if(session!==activeSession||session.index!==activeIndex||!session.introducing)return;
   record.introduced=true;session.discoveries=(session.discoveries||0)+1;session.introducing=false;checkMilestones();save();question();
 },actions);actions.children[actions.children.length-1]?.focus();
 // A discovery uses the quiz card, not the pet's changing dialogue bubble.
 ++speechGeneration;hideBubble();if(state.auto&&unlocked&&!state.quiet)speak(k.char,true);
}
let studyRewardTimer=0;
function showStudyReward(correct,food){
 const reward=$('studyReward');if(!reward)return;
 clearTimeout(studyRewardTimer);
 $('studyRewardText').textContent=food>0?'+'+Math.round(food*10)/10+' fullness':correct?'Happy '+companionName()+'!':'Good effort!';
 $('studyRewardSpark').textContent=correct?'✧':'♡';
 reward.classList.toggle('gentle',!correct);reward.hidden=false;
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
   reward.animate?.([{opacity:0,transform:'translateY(8px) scale(.94)'},{opacity:1,transform:'translateY(0) scale(1)',offset:.23},{opacity:1,transform:'translateY(-4px)',offset:.72},{opacity:0,transform:'translateY(-12px)'}],{duration:1500});
 }
 studyRewardTimer=setTimeout(()=>{reward.hidden=true},1550);
}
function showMasteryReward(k,oldLevel,newLevel,correct){
 const row=$('masteryReward');
 if(session.manual){row.hidden=true;return}
 row.hidden=false;row.classList.toggle('gain',newLevel>oldLevel);row.classList.toggle('review',newLevel<=oldLevel);
 $('masteryRewardLabel').textContent=newLevel===MASTERY_MAX&&newLevel>oldLevel?'Mastered!':newLevel>oldLevel?'Mastery +'+((newLevel-oldLevel)*10)+'%':correct?(newLevel===MASTERY_MAX?'Mastery maintained':'Recall reinforced'):'Keep practising';
 $('masteryRewardValue').textContent=newLevel*10+'%';
 $('masteryRewardBar').value=newLevel*10;
 if(newLevel>oldLevel&&!matchMedia('(prefers-reduced-motion: reduce)').matches)row.animate?.([{opacity:.4,transform:'translateY(3px)'},{opacity:1,transform:'translateY(0)'}],{duration:240});
}
function showCompletion(){
 playEffect('complete');card.classList.add('completed');
 $('quizCount').textContent='Practice complete';
 $('quizInstruction').textContent=session.correct+'/'+session.questions.length+' correct';
 $('quizPrompt').textContent='おつかれさま！';$('quizPrompt').classList.add('word-english');
 const box=document.createElement('div');box.className='completion-rewards';
 const title=document.createElement('strong');title.textContent='Nice time studying together!';
 const summary=document.createElement('span');summary.textContent=(session.gains||0)+' mastery gains'+((session.mastered||0)?' · '+session.mastered+' mastered!':'');
 const discoveries=document.createElement('small');discoveries.textContent=session.discoveries?session.discoveries+' new discoveries':'Every review helps you remember.';
 box.append(title,summary,discoveries);if(session.points){const points=document.createElement('small');points.className='completion-points';points.textContent='+'+session.points+' shop points';box.append(points)}if(session.bondGain){const bond=document.createElement('small');bond.className='friend-gain';bond.textContent='♡ +'+session.bondGain+' friendship XP';box.append(bond)}panel.append(box);
 $('quizFeedback').textContent=session.food>0?'+'+Math.round(session.food*10)/10+' fullness for '+companionName():companionName()+' is full and happy!';
 $('endPractice').hidden=true;
}

/* A reveal can be resumed after closing or reloading; it never rolls a second item. */
const CHEST_ARM_DELAY=400;
let revealTimer=0,revealGeneration=0,revealVisible=false,chestArmTimer=0,chestArmed=false;
function disarmChest(){clearTimeout(chestArmTimer);chestArmed=false;$('revealChest').disabled=true;$('chestOpen').disabled=true}
function showShopReveal(animate=false,freshPurchase=false){
 const p=state.rewards.pendingReveal,item=ITEMS.find(i=>i.id===p?.id);
 if(!item){state.rewards.pendingReveal=null;save();shopView(false);return}
 clearTimeout(revealTimer);disarmChest();const generation=++revealGeneration;revealVisible=false;
 shopView('reveal');
 const chest=p.source==='chest',sealed=chest&&!p.opened,motion=animate&&chest&&p.opened&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
 const stage=$('revealStage');for(const cls of ['opening','revealed','sealed'])stage.classList.remove(cls);
 $('revealChest').hidden=!chest;$('revealChest').disabled=true;$('chestOpen').disabled=true;
 $('revealChest').setAttribute('aria-label',sealed?'Open mystery chest':'Mystery chest');
 $('revealItemIcon').hidden=true;$('revealDetails').hidden=true;$('revealSkip').hidden=!motion;
 $('chestPrompt').hidden=!sealed;$('chestPrompt').textContent='Tap your chest to open it!';$('chestOpen').hidden=!sealed;
 $('revealName').textContent='';$('revealRarity').textContent='';$('revealStage').dataset.rarity='';$('revealItemIcon').textContent='';
 $('revealHeading').textContent=sealed?'Your treasure awaits!':chest?'A little treasure...':'New item discovered!';
 $('revealStatus').textContent=sealed?'Mystery chest acquired. Ready to open.':motion?'Opening mystery chest':'';
 if(sealed){
  stage.classList.add('sealed');
  // Move focus off the removed purchase control. Do not focus an opening button
  // until the initial purchase/reopen gesture has settled.
  $('revealHeading').focus();
  if(freshPurchase)playEffect('discovery');
  chestArmTimer=setTimeout(()=>{
   if(generation!==revealGeneration||!$('shopDialog').open||$('revealPanel').hidden||state.rewards.pendingReveal?.source!=='chest'||state.rewards.pendingReveal.opened!==false)return;
   chestArmed=true;$('revealChest').disabled=false;$('chestOpen').disabled=false;
  },CHEST_ARM_DELAY);
  return
 }
 if(motion){stage.classList.add('opening');playEffect('chest');revealTimer=setTimeout(()=>{if(generation===revealGeneration&&$('shopDialog').open)revealShopItem(true)},1500)}
 else revealShopItem(animate||freshPurchase);
}
function openChestInteraction(event){
 if(!chestArmed||!$('shopDialog').open||$('revealPanel').hidden||!$('revealStage').classList.contains('sealed')||event?.repeat)return;
 // Persist the explicit open transition before starting animation; a failed
 // storage write leaves the existing paid chest sealed and retryable.
 const r=state.rewards,next={...r,pendingReveal:r.pendingReveal?{...r.pendingReveal}:null};
 if(!openPurchasedChest(next))return;
 if(!saveStore.write({...state,rewards:next})){$('revealStatus').textContent='Could not save. Your chest is still closed. Try again.';$('chestPrompt').textContent='Could not save. Try opening again.';return}
 state.rewards=next;disarmChest();showShopReveal(true);
}
function revealShopItem(sound=false){
 const p=state.rewards.pendingReveal,item=ITEMS.find(i=>i.id===p?.id);if(!item||!p.opened||revealVisible||!$('shopDialog').open)return;
 if(sound)playEffect('reveal');clearTimeout(revealTimer);++revealGeneration;revealVisible=true;
 $('revealStage').classList.remove('opening','sealed');$('revealStage').classList.add('revealed');
 $('revealName').textContent=item.name;$('revealItemIcon').textContent=item.icon;$('revealStage').dataset.rarity=item.rarity;$('revealRarity').textContent=item.rarity[0].toUpperCase()+item.rarity.slice(1)+' · '+item.slot;$('revealRarity').dataset.rarity=item.rarity;
 $('revealItemIcon').hidden=false;$('revealDetails').hidden=false;$('revealSkip').hidden=true;
 $('chestPrompt').hidden=true;$('chestOpen').hidden=true;
 $('revealHeading').textContent='New item discovered!';$('revealStatus').textContent=item.name+' added to your collection.';
}
function dismissShopReveal(equip){
 if(!state.rewards.pendingReveal||!revealVisible||!state.rewards.pendingReveal.opened)return;
 clearTimeout(revealTimer);++revealGeneration;revealVisible=false;finishReveal(state.rewards,equip);const earned=checkMilestones();save();
 renderRewards();shopView('collection');$('collectionMilestone').hidden=!earned.length;$('collectionMilestone').textContent=earned.length?'Achievement unlocked: '+earned.map(m=>m.name).join(' · '):'';
}
$('collectionTab').onclick=()=>shopView('collection');
$('revealChest').onclick=openChestInteraction;$('chestOpen').onclick=openChestInteraction;
// Holding Enter must not turn one purchase gesture into an open action.
for(const id of ['revealChest','chestOpen'])$(id).onkeydown=e=>{if(e.repeat&&(e.key==='Enter'||e.key===' '))e.preventDefault()};
$('revealSkip').onclick=()=>{if(!$('revealSkip').hidden&&$('shopDialog').open&&!$('revealPanel').hidden)revealShopItem(true)};
$('revealEquip').onclick=()=>dismissShopReveal(true);
$('revealContinue').onclick=()=>dismissShopReveal(false);
/* V0.7 — a quiet, permanent relationship milestone, not another care need. */
function gainFriendship(source,amount){
 const result=earnFriendship(state.friendship,source,amount);
 if(result.gain){renderFriendship();if(source!=='study')checkMilestones()}
 if(result.after>result.before){
   const toast=$('friendToast');clearTimeout(friendToastTimer);toast.textContent='♡ Friendship Lv. '+result.after+' — '+FRIEND_LEVELS[result.after-1].name;toast.hidden=false;
   friendToastTimer=setTimeout(()=>{toast.hidden=true},4500);
 }
 return result.gain;
}
function renderFriendship(){
 const f=state.friendship,lv=friendshipLevel(f),currentTier=FRIEND_LEVELS[lv-1],next=FRIEND_LEVELS[lv];
 $('friendMiniLevel').textContent='Lv. '+lv;
 $('friendOpen').setAttribute('aria-label','Friendship level '+lv+' — view friendship');
 if(!$('friendDialog').open)return;
 $('friendLevel').textContent='Friendship Lv. '+lv;$('friendTitle').textContent=currentTier.name;
 $('friendProgress').value=next?Math.floor((f.xp-currentTier.xp)/(next.xp-currentTier.xp)*100):100;
 $('friendNext').textContent=next?(f.xp-currentTier.xp)+' / '+(next.xp-currentTier.xp)+' bond XP · Next: '+next.name:'All friendship milestones reached. Enjoy your time together!';
 const container=$('friendMilestones');const signature=String(lv);if(container.dataset.level===signature)return;
 container.dataset.level=signature;container.replaceChildren();
 FRIEND_LEVELS.forEach((tier,i)=>{
   const row=document.createElement('div');row.className='friend-milestone '+(i+1<lv?'reached':i+1===lv?'current':'locked');
   const mark=document.createElement('span');mark.className='friend-mark';mark.textContent=i+1<=lv?'♡':'○';
   const info=document.createElement('div');const name=document.createElement('strong');name.textContent='Lv. '+(i+1)+' · '+tier.name;
   const detail=document.createElement('small');detail.textContent=tier.unlock;info.append(name,detail);row.append(mark,info);container.append(row);
 });
}
$('friendOpen').onclick=()=>{if(!$('friendDialog').open)$('friendDialog').showModal();renderFriendship()};
$('friendClose').onclick=()=>$('friendDialog').close();
renderFriendship();

/* V0.8 — expressive movement is separate from the replaceable placeholder artwork. */
function normalizeBehavior(s){
 s.expressiveBehavior=s.expressiveBehavior!==false;
 s.reactionVoiceMode=s.reactionVoiceMode==='queue'?'queue':'responsive';
 s.reactionClips=normalizeReactionClips(s.reactionClips,clipPhrases);
}
function renderMood(){
 const mood=state.expressiveBehavior?ambientMood(state):'calm';
 $('pet').dataset.ambient=mood;const motion=state.expressiveBehavior?personalityMotion(state.profile,availableModPersonalities()):{pace:1};$('pet').style.setProperty('--personality-pace',String(motion.pace));
 $('petMood').textContent=!state.expressiveBehavior?'Click '+companionName()+' to pet':({hungry:'A little hungry · click to pet',gentle:'Taking it easy · click to pet',content:'Feeling content · click to pet',calm:'Click '+companionName()+' to pet'})[mood];
}
function showExpression(kind){
 if(!state.expressiveBehavior)return;
 const el=$('petExpression');clearTimeout(expressionTimer);
 el.textContent=({pet:personalityMotion(state.profile,availableModPersonalities()).expression,correct:'✧',encourage:'♡'})[kind]||'✧';
 el.dataset.kind=kind;el.hidden=false;
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)el.animate?.([{opacity:0,transform:'translateY(8px) scale(.8)'},{opacity:1,transform:'translateY(0) scale(1)',offset:.2},{opacity:1,transform:'translateY(-8px)',offset:.7},{opacity:0,transform:'translateY(-15px)'}],{duration:1100});
 expressionTimer=setTimeout(()=>{el.hidden=true},1150);
}
function initBehaviorSettings(){
 const select=$('clipPhrase');
 for(const phrase of clipPhrases)select.append(new Option(phrase,phrase));
 select.value=clipPhrases[0];
 function renderClip(){
   const has=!!state.reactionClips[select.value];
   $('clipStatus').textContent=has?'Recording ready for overlapping playback.':'No recording attached. Using browser voice.';
   $('clipRemove').disabled=!has;$('clipPreview').disabled=!has;
 }
 $('expressiveBehavior').checked=state.expressiveBehavior;$('reactionVoiceMode').value=state.reactionVoiceMode;
 $('expressiveBehavior').onchange=()=>{state.expressiveBehavior=$('expressiveBehavior').checked;if(!state.expressiveBehavior){clearTimeout(expressionTimer);$('petExpression').hidden=true}renderMood();save()};
 $('reactionVoiceMode').onchange=()=>{state.reactionVoiceMode=$('reactionVoiceMode').value==='queue'?'queue':'responsive';reactionPlayer.stop();if(synth?.pending||synth?.speaking)synth.cancel();save()};
 select.onchange=renderClip;
 $('clipFile').onchange=()=>{
   const file=$('clipFile').files?.[0],phrase=select.value;if(!file)return;
   if(file.size>100000||!/^audio\//.test(file.type)){$('clipStatus').textContent='Choose an audio file under 100 KB.';$('clipFile').value='';return}
   const reader=new FileReader();
   reader.onload=()=>{const valid=normalizeReactionClips({[phrase]:reader.result},clipPhrases);if(!valid[phrase]){$('clipStatus').textContent='Unsupported audio format.';return}state.reactionClips[phrase]=valid[phrase];reactionPlayer.preload(state.reactionClips);save();renderClip()};
   reader.onerror=()=>{$('clipStatus').textContent='Could not read audio file.'};reader.readAsDataURL(file);$('clipFile').value='';
 };
 $('clipRemove').onclick=()=>{delete state.reactionClips[select.value];reactionPlayer.stop();reactionPlayer.preload(state.reactionClips);save();renderClip()};
 $('clipPreview').onclick=()=>{if(!reactionPlayer.play(select.value,state.reactionClips,state.volume,state.rate,()=>{$('clipStatus').textContent='Could not play recording.'}))$('clipStatus').textContent='Recording or audio output unavailable.'};
 const autoChange=$('auto').onchange;$('auto').onchange=()=>{autoChange?.();if(!state.auto)reactionPlayer.stop()};
 const volumeChange=$('volume').onchange;$('volume').onchange=()=>{volumeChange?.();reactionPlayer.stop()};
 renderClip();renderMood();renderStudyHome();
}
initBehaviorSettings();

/* V0.9: read-only home hints and round progress. No new mastery or reward rules. */
function studyHomeSnapshot(s,now=Date.now()){
 const chars=eligibleKana(s),words=eligibleWords(s);
 const entries=[...chars.map(k=>s.learning[k.char]),...words.map(w=>s.wordLearning[w.char])];
 const due=entries.filter(r=>r&&r.due<=now).length;
 const mastered=entries.filter(r=>r?.level===MASTERY_MAX).length;
 const allKnown=entries.length>0&&mastered===entries.length;
 const next=allKnown?Math.min(...entries.map(r=>r.due)):null;
 return {due,mastered,allKnown,next,eligible:entries.length};
}
function setStudyFocus(value){
 const next=normalizeStudyFocus(value);
 if(replacingSave||session||document.querySelector('dialog[open]')||!saveStore.write({...state,studyFocus:next})){ $('studyFocusSelect').value=state.studyFocus;$('studyFocusNotice').textContent='Study focus could not be saved. Close the current activity and try again.';return }
 state.studyFocus=next;renderStudyHome();
}
$('studyFocusSelect').onchange=()=>setStudyFocus($('studyFocusSelect').value);
$('studyFocusAll').onclick=()=>setStudyFocus('all');
$('studyNotebookOpen').onclick=()=>{if(!session&&!document.querySelector('dialog[open]'))$('openNotebook').onclick()};
function renderStudyHome(){
 const home=$('studyHome');if(!home)return;
 // render() is called once during initialization after session is initialized.
 home.hidden=!!session;const view=studyFocusView(state.studyFocus);$('studyNotebookLabel').textContent=view.beginner?'Hiragana & katakana notebook':view.all?'Japanese notebook':'Vocabulary, kanji & grammar';$('studyFocusSelect').value=view.mode;$('studyFocusAll').hidden=view.all;$('dailyWordOpen').hidden=!view.extra;$('learningPathOpen').hidden=!view.extra;$('studyFocusNotice').textContent=view.beginner?'Focus on kana. Choose Show all to explore more.':view.future?'This level is a future curriculum goal. Available activities are starter content.':view.all?'All learning activities are visible.':'Focus on vocabulary, kanji and grammar. Kana review is still available.'; $('studyFocusQuizNote').hidden=view.all;
 const snapshot=studyHomeSnapshot(state),done=state.rewards.quizDone;
 $('studyTitle').textContent=done?'Keep learning together':'Study together';
 $('studyLength').textContent='Up to '+state.quizLength+' questions';
 $('studyDaily').textContent=done?'✓ Daily quiz done':'Daily quiz available';
 $('studyHint').textContent=snapshot.due?snapshot.due+' review'+(snapshot.due===1?'':'s')+' ready. A little practice goes a long way.':!snapshot.eligible?'Choose characters in your notebook to get started.':snapshot.allKnown?'All selected items mastered. '+(snapshot.next>Date.now()?'Next review in about '+Math.max(1,Math.ceil((snapshot.next-Date.now())/60000))+' min.':'Review when you feel ready.'):'Practise familiar kana and discover new ones at your own pace.';
}
function renderRoundProgress(){
 const progress=$('roundProgress'),count=session?.questions?.length||0;
 progress.hidden=!count;progress.max=count||1;progress.value=count?Math.min(count,session.index+(session.answered?1:0)):0;
 progress.setAttribute('aria-label',count?progress.value+' of '+count+' questions answered':'Questions answered');
}

// Run after test preferences and all UI handlers have been initialized.
function showOpeningGreeting(){
 if(state.focus.active||state.quiet||!state.greetingsEnabled)return;
 const line=ownerLine(characterArrival(openingGreeting()));say(line);startupGreeting=line;
 // Hold the arrival greeting until the first user interaction, or newer dialogue.
 if(!unlocked)clearTimeout(hideTimer);
 lastTalk=Date.now();
}
showOpeningGreeting();

/* V0.9.3 — quiet, read-only overview of study history. */

function renderWeeklyRecap(){
 const recap=weeklyRecap(state.statistics),w=recap.current,p=recap.previous;
 $('weeklyDates').textContent=w.from+' – '+w.to+' · local dates';
 $('weeklyDays').textContent=w.days+' / 7';$('weeklyQuizzes').textContent=(w.estimated?'≥ ':'')+w.quizzes;
 $('weeklyAnswers').textContent=w.answers;$('weeklyAccuracy').textContent=w.accuracy===null?'—':w.accuracy+'%';
 const calendar=$('weeklyCalendar');calendar.replaceChildren();
 for(const d of w.rows){
  const cell=document.createElement('div');cell.className='journey-day'+(d.quizzes?' studied':'');
  const label=document.createElement('small');label.textContent=d.key.slice(8);
  const mark=document.createElement('span');mark.textContent=d.quizzes?'✓':d.known?'·':'?';
  const note=d.key+': '+(d.quizzes?(d.estimated?'at least ':'')+d.quizzes+' completed quizzes':d.known?'no recorded completed quiz':'history unavailable');
  cell.append(label,mark);cell.setAttribute('aria-label',note);cell.title=note;calendar.append(cell);
 }
 $('weeklyMessage').textContent=w.days===0?'Whenever you are ready, a little practice is a good start.':w.days===1?'You made time to learn Japanese on one day. Every bit of practice counts.':'You made time to learn Japanese on '+w.days+' days. Keep going at your own pace.';
 $('weeklyComparison').textContent=w.partial||p.partial?'Previous seven-day comparison unavailable: some history is incomplete or estimated.':'Previous seven days: '+p.days+' study '+(p.days===1?'day':'days')+' · '+p.quizzes+' completed '+(p.quizzes===1?'quiz':'quizzes')+'.';
 $('weeklyNote').textContent=(w.partial?'Some history is incomplete or estimated. ':'')+'Only completed standard quizzes are counted here. Optional activities are not included.';
}

function renderStatistics(){
 if(!$('statisticsDialog').open)return;
 const st=statisticsSnapshot(state);renderWeeklyRecap();
 $('journeyStreak').textContent=st.current+' '+(st.current===1?'day':'days');
 $('journeyBest').textContent='Personal best: '+st.best+' '+(st.best===1?'day':'days');
 $('journeyQuizzes').textContent=(st.estimated?'≥ ':'')+st.quizzes;
 $('journeyAccuracy').textContent=st.accuracy===null?'—':st.accuracy+'%';
 $('journeyDays').textContent=st.days;$('journeyPerfect').textContent=st.perfect;
 const calendar=$('journeyCalendar');calendar.replaceChildren();
 for(const day of st.recent){
   const cell=document.createElement('div');cell.className='journey-day'+(day.quizzes?' studied':'');
   const label=document.createElement('small');label.textContent=day.key.slice(8);
   const mark=document.createElement('span');mark.textContent=day.quizzes?'✓':'·';
   cell.append(label,mark);cell.setAttribute('aria-label',day.key+': '+(day.quizzes?(day.estimated?'at least ':'')+day.quizzes+' completed quizzes':'no recorded completed quiz'));cell.title=day.key+': '+(day.estimated?'at least ':'')+day.quizzes+' recorded quizzes';calendar.append(cell);
 }
 $('journeyCalendarNote').textContent='Local calendar dates · one completed standard quiz marks a day.';
 const mastery=$('journeyMastery');mastery.replaceChildren();
 for(const [name,m] of [['Hiragana',st.hiragana],['Katakana',st.katakana],['Vocabulary',st.words]]){
   const row=document.createElement('div');row.className='journey-mastery';
   const label=document.createElement('div');label.className='journey-mastery-label';const title=document.createElement('strong');title.textContent=name;const count=document.createElement('small');count.textContent=m.mastered+' / '+m.total+' mastered';label.append(title,count);
   const progress=document.createElement('progress');progress.max=m.total;progress.value=m.mastered;progress.setAttribute('aria-label',name+' mastery');
   const intro=document.createElement('small');intro.textContent=m.introduced+' introduced';row.append(label,progress,intro);mastery.append(row);
 }
 $('journeyAnswers').textContent=st.right+' correct · '+st.wrong+' incorrect · includes recorded answers from unfinished standard quizzes.';
 $('journeyFriend').textContent='♡ Friendship Lv. '+friendshipLevel(state.friendship);
 $('journeyCollection').textContent='✧ '+st.collected+' / '+st.collectionTotal+' treasures';
 $('journeyHistoryNote').textContent='Quiz and streak tracking started '+state.statistics.started+'. '+(st.estimated?'A previous saved daily completion is included as at least one quiz; older totals and streaks are unknown. ':'Earlier quiz totals and streaks are not available. ')+'Accuracy and mastery use existing learning records. Streaks are informational, not a requirement.';
}
$('statisticsOpen').onclick=()=>{if(!$('statisticsDialog').open)$('statisticsDialog').showModal();renderStatistics()};
$('statisticsClose').onclick=()=>$('statisticsDialog').close();

/* V0.9.4 — permanent milestones are earned at real gameplay events. */
function checkMilestones(sound=true){
 const items=unlockMilestones(state);
 if(items.length){
   if(sound)playEffect('achievement');const toast=$('milestoneToast');clearTimeout(milestoneTimer);
   toast.textContent=items.length===1?'✦ Achievement unlocked · '+items[0].name:'✦ '+items.length+' achievements unlocked · '+items.map(m=>m.name).join(' · ');
   toast.hidden=false;milestoneTimer=setTimeout(()=>{toast.hidden=true},4500);
   if($('shopDialog').open&&!$('achievementPanel').hidden)renderMilestones();
 }
 return items;
}
function renderMilestones(){
 const items=milestoneProgress(state),count=items.filter(m=>m.earned).length,filter=$('milestoneFilter').value||'all';
 $('milestoneCount').textContent=count+' / '+MILESTONES.length+' unlocked';
 $('milestoneProgress').max=MILESTONES.length;$('milestoneProgress').value=count;
 const gallery=$('milestoneGallery');
 const signature=JSON.stringify([filter,items.map(m=>[m.earned,m.progress,m.at])]);if(gallery.dataset.signature===signature)return;gallery.dataset.signature=signature;
 gallery.replaceChildren();
 const visible=items.filter(m=>filter==='all'||(filter==='earned'?m.earned:!m.earned));
 if(!visible.length){const empty=document.createElement('p');empty.className='milestone-note';empty.textContent=filter==='earned'?'Your first achievement awaits.':'Every achievement is unlocked!';gallery.append(empty);return}
 for(const group of [...new Set(visible.map(m=>m.group))]){
   const section=document.createElement('section');section.className='milestone-group';
   const heading=document.createElement('h4');heading.textContent=group;section.append(heading);
   const grid=document.createElement('div');grid.className='milestone-grid';
   for(const m of visible.filter(x=>x.group===group)){
     const tile=document.createElement('div');tile.className='milestone-tile '+(m.earned?'earned':'locked');tile.dataset.milestone=m.id;
     const icon=document.createElement('span');icon.className='milestone-icon';icon.textContent=m.icon;icon.setAttribute('aria-hidden','true');
     const name=document.createElement('strong');name.textContent=m.name;
     const desc=document.createElement('small');desc.textContent=m.description;
     const status=document.createElement('span');status.className='milestone-status';
     status.textContent=m.earned?(m.at===null?'Unlocked · earlier progress':'Unlocked · '+new Date(m.at).toLocaleDateString()):m.progress+' / '+m.goal;
     const bar=document.createElement('progress');bar.max=m.goal;bar.value=m.earned?m.goal:m.progress;bar.setAttribute('aria-label',m.name+' progress');
     tile.append(icon,name,desc,bar,status);grid.append(tile);
   }
   section.append(grid);gallery.append(section);
 }
}
$('milestoneFilter').onchange=renderMilestones;
$('journeyAchievements').onclick=()=>{$('statisticsDialog').close();if(!$('shopDialog').open)$('shopDialog').showModal();shopView(true)};

/* V0.9.5: appearance is a cosmetic preference only. */
function renderAppearance(){
 const form=availableForms().find(f=>f.id===state.appearance)||companionForm(state.appearance),items=visualEquipment(equippedItems(state.rewards),state.cosmetics,activeCosmetics(modRecord.library,'accessory'));
 for(const [artId,accessoryId] of [['petArt','equippedItem'],['collectionArt','collectionEquippedIcon'],['friendArt','friendAccessory'],['appearanceArt','appearanceAccessory'],['profileArt','profileAccessory']]){
   const art=$(artId),overlay=$(accessoryId);
   if(art.dataset.form!==form.id||(isCosmeticRef(form.id)&&art.src!==form.asset)){art.src=form.asset;art.dataset.form=form.id}art.alt=form.alt.replace('Miguru',()=>companionName());
   overlay.hidden=!items.length;const signature=JSON.stringify([form.id,modRevision,items.map(i=>i.id)]);if(overlay.dataset.signature!==signature){overlay.dataset.signature=signature;overlay.replaceChildren();for(const item of items){const icon=document.createElement('span');icon.className='form-accessory';icon.dataset.slot=item.slot;if(item.asset){const image=document.createElement('img');image.src=item.asset;image.alt='';icon.append(image);icon.classList.add('mod-accessory');icon.style.setProperty('--mod-size',item.size+'%')}else icon.textContent=item.icon;const [x,y]=form.anchors[item.slot]||accessoryAnchor(form.id,item.asset?({head:'beret',face:'glasses',neck:'scarf',charm:'star'})[item.slot]:item.id);icon.style.setProperty('--anchor-x',x+'%');icon.style.setProperty('--anchor-y',y+'%');overlay.append(icon)}}
 }
 $('pet').dataset.form=form.id;
 const formLabel=form.name+(form.id!==state.appearance?' (saved skin unavailable)':'');$('appearanceName').textContent=formLabel;$('profileFormName').textContent=formLabel;
 for(const tile of $('appearanceChoices').children){const active=tile.dataset.form===state.appearance;tile.setAttribute('aria-pressed',String(active));tile.classList.toggle('selected',active);tile.children[2].textContent=active?'✓ Selected':'Choose'}
}
function initAppearance(){
 const list=$('appearanceChoices');list.replaceChildren();
 for(const form of availableForms()){
   const button=document.createElement('button');button.type='button';button.className='appearance-tile';button.dataset.form=form.id;
   const image=document.createElement('img');image.src=form.asset;image.alt='';const name=document.createElement('strong');name.textContent=form.name;const status=document.createElement('small');button.append(image,name,status);
   button.onclick=()=>saveCosmeticSelection({appearance:form.id});list.append(button);
 }
 renderAppearance();renderCosmeticChoices();
}
initAppearance();

/* V0.9.6: generated sound effects, independent from Japanese speech. */
function playEffect(name){if(!state.effectsEnabled||state.quiet||document.hidden)return false;return effectsPlayer.play(name,state.effectsVolume,selectedMedia(modRecord.library,state.profile,'sound')?.cues[name])}
function stopRevealFeedback(){clearTimeout(revealTimer);disarmChest();++revealGeneration;effectsPlayer.stop()}
function initEffectsSettings(){
 $('effectsEnabled').checked=state.effectsEnabled;$('effectsVolume').value=state.effectsVolume;
 const update=()=>{$('effectsRead').textContent=Math.round(state.effectsVolume*100)+'%';$('effectsPreview').disabled=!state.effectsEnabled||!state.effectsVolume;$('effectsStatus').textContent=state.quiet?'Quiet mode silences voice and sound effects.':'Independent of Japanese voice volume.'};
 $('effectsEnabled').onchange=()=>{state.effectsEnabled=$('effectsEnabled').checked;effectsPlayer.stop();update();save()};
 $('effectsVolume').oninput=$('effectsVolume').onchange=()=>{state.effectsVolume=Number($('effectsVolume').value);normalizeEffects(state);effectsPlayer.stop();update();save()};
 $('effectsPreview').onclick=()=>{if(!playEffect('reveal'))$('effectsStatus').textContent=state.quiet?'Turn off quiet mode to preview.':'Sound unavailable or muted.'};
 const priorQuiet=$('quietToggle').onclick;$('quietToggle').onclick=()=>{priorQuiet();update()};
 update();
}
initEffectsSettings();

/* V0.9.8 — optional activities, intentionally isolated from graded study. */
let communityStudy=null;let studio=null,writingStrokes=[],activeStroke=null,writingPointer=null,guideVisible=true;
const studioAudioAvailable=()=>!!synth&&voices().length>0&&state.volume>0&&!state.quiet;
let studioBrowseAll=false;
function studioMenu(){
 listeningChallenge.reset();conversationPractice.reset();
 studio=null;communityStudy=null;activeStroke=null;writingPointer=null;
 $('communityRound').hidden=true;$('communityJapanese').textContent='';$('communityReading').textContent='';$('communityEnglish').textContent='';
 $('practiceMenu').hidden=false;$('practiceRound').hidden=true;
 $('practiceMenuNote').textContent='';
 const list=$('practiceModes');list.replaceChildren();
 const savedFocus=studyFocusView(state.studyFocus),focusView=studioBrowseAll?studyFocusView('all'):savedFocus;
 $('studioListeningMenu').hidden=!focusView.extra;$('studioConversationMenu').hidden=!focusView.extra;
 $('studioFocusNote').textContent=savedFocus.all?'':studioBrowseAll?'All practice activities shown for this visit.':savedFocus.beginner?'Showing kana practice.':'Showing starter word and sentence practice.';
 $('studioShowAll').hidden=savedFocus.all;$('studioShowAll').textContent=studioBrowseAll?'Return to study focus':'Show all practice activities';$('studioShowAll').setAttribute('aria-pressed',String(studioBrowseAll));
 for(const mode of PRACTICE_MODES.filter(m=>focusView.practice.includes(m.id))){
   const count=practicePool(state,mode.id).length;
   const unavailable=mode.id==='listening'&&!studioAudioAvailable();
   const b=document.createElement('button');b.type='button';b.className='practice-mode';b.disabled=!count||unavailable;
   const symbol=document.createElement('span');symbol.className='practice-symbol';symbol.textContent=mode.symbol;
   const info=document.createElement('span');const title=document.createElement('strong');title.textContent=mode.name;const detail=document.createElement('small');detail.textContent=mode.description;const status=document.createElement('small');status.className='practice-mode-status';status.textContent=unavailable?'Japanese audio required (quiet mode off)':count?count+' available':mode.id==='building'?'Unlock two-kana words in regular study':mode.id==='listening'?'Introduce at least two distinguishable kana in one alphabet':'Introduce or select kana first';info.append(title,detail,status);b.append(symbol,info);b.onclick=()=>startStudio(mode.id);list.append(b);
 }
 for(const deck of (focusView.extra?activeStudyRoom(modRecord.library,'learning'):[])){
  const b=document.createElement('button');b.type='button';b.className='practice-mode';b.dataset.deck=deck.id;
  const symbol=document.createElement('span');symbol.className='practice-symbol';symbol.textContent='語';
  const info=document.createElement('span'),title=document.createElement('strong'),detail=document.createElement('small'),status=document.createElement('small');
  title.textContent=deck.name;detail.textContent=deck.description;status.textContent=deck.cards.length+' community cards · '+deck.packName;info.append(title,detail,status);b.append(symbol,info);b.onclick=()=>startCommunityStudy(deck.id);list.append(b);
 }
}
function startCommunityStudy(id){
 if(session||studio||communityStudy||!$('practiceDialog').open)return;
 const deck=activeStudyRoom(modRecord.library,'learning').find(d=>d.id===id);if(!deck)return;
 communityStudy={deck,index:0,revealed:false,revision:modRevision};
 $('practiceMenu').hidden=true;$('practiceRound').hidden=true;$('communityRound').hidden=false;
 renderCommunityStudy();
}
function renderCommunityStudy(){
 const round=communityStudy;if(!round||round.revision!==modRevision){studioMenu();return}
 const done=round.index>=round.deck.cards.length,card=round.deck.cards[round.index];
 $('communityCount').textContent=done?'Deck complete':round.deck.name+' · '+(round.index+1)+'/'+round.deck.cards.length;
 $('communityProgress').max=round.deck.cards.length;$('communityProgress').value=round.index+(round.revealed&&!done?1:0);
 $('communityJapanese').textContent=done?'おつかれさま！':card.japanese;
 $('communityReading').textContent=done?'':card.reading;$('communityEnglish').textContent=done?'All cards visited. No mastery or rewards changed.':card.english;
 $('communityAnswer').hidden=!done&&!round.revealed;
 $('communityReveal').hidden=done||round.revealed;$('communityNext').hidden=!round.revealed&&!done;
 $('communityNext').textContent=done?'Review again':round.index+1===round.deck.cards.length?'Finish':'Next card';
}
function startStudio(mode){
 if(session||!$('practiceDialog').open||studio||(mode==='listening'&&!studioAudioAvailable()))return;
 const questions=practiceRound(state,mode,state.quizLength);if(!questions.length){$('practiceMenuNote').textContent='No eligible items for this activity yet.';return}
 studio={mode,questions,index:0,correct:0,answered:false,finished:false,chosen:[],tiles:[]};
 $('practiceMenu').hidden=true;$('practiceRound').hidden=false;
 studioQuestion();
}
function studioButton(label,fn,parent){
 const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=fn;parent.append(b);return b
}
function studioQuestion(){
 const round=studio;if(!round||round.finished)return;
 const k=round.questions[round.index],index=round.index,opts=$('practiceOptions'),actions=$('practiceActions');
 round.answered=false;round.chosen=[];opts.replaceChildren();actions.replaceChildren();
 $('practiceFeedback').textContent='';$('practiceCount').textContent=(PRACTICE_MODES.find(m=>m.id===round.mode).name)+' · '+(index+1)+'/'+round.questions.length;
 $('practiceProgress').max=round.questions.length;$('practiceProgress').value=index;
 $('practiceWriting').hidden=round.mode!=='writing';
 $('practicePrompt').textContent='';$('practicePrompt').className='studio-prompt';
 const valid=()=>studio===round&&round.index===index&&!round.answered&&!round.finished;
 const choose=(label,ok)=>studioButton(label,()=>{if(valid())studioAnswer(ok)},opts);
 if(round.mode==='writing'){
   $('practiceInstruction').textContent='Trace the kana, or hide the guide and write from memory.';
   $('practicePrompt').textContent=k.sound;
   $('writingGuide').textContent=k.char;guideVisible=true;writingStrokes=[];activeStroke=null;writingPointer=null;
   updateWritingGuide();drawWriting();
   studioButton('Listen',()=>{if(valid())speak(k.char,true)},actions);
   studioButton('Done drawing',()=>{if(valid()){if(!writingStrokes.length){$('practiceFeedback').textContent='Draw a stroke first, or skip this character.';return}studioAnswer(null)}},actions);
   studioButton('Skip',()=>{if(valid())studioAnswer(null,true)},actions);
 }else if(round.mode==='listening'){
   $('practiceInstruction').textContent='Listen, then choose the kana you heard.';
   studioButton('♫ Play Japanese sound',()=>{if(valid()){if(studioAudioAvailable())speak(k.char,true);else $('practiceFeedback').textContent='Japanese audio unavailable. Return to Modes or skip.'}},$('practicePrompt'));
   for(const char of listeningChoices(state,k))choose(char,char===k.char);
   studioButton('Skip',()=>{if(valid())studioAnswer(null,true)},actions);
 }else if(round.mode==='building'){
   $('practiceInstruction').textContent='Build the Japanese word from the tiles.';
   $('practicePrompt').textContent=k.meaning+' · '+k.sound;round.tiles=wordTiles(state,k);renderWordTiles();
   studioButton('Check word',()=>{if(valid()&&round.chosen.length===Array.from(k.char).length)studioAnswer(round.chosen.map(id=>round.tiles[id].char).join('')===k.char)},actions);
   studioButton('Clear',()=>{if(valid()){round.chosen=[];renderWordTiles()}},actions);renderWordTiles();
 }else{
   $('practiceInstruction').textContent='Which sound matches this kana?';
   $('practicePrompt').textContent=k.char;for(const sound of options(k))choose(sound,sound===k.sound);
 }
}
function renderWordTiles(){
 const round=studio;if(!round||round.mode!=='building')return;const k=round.questions[round.index],index=round.index,opts=$('practiceOptions');opts.replaceChildren();
 const display=document.createElement('div');display.className='word-built';
 for(let i=0;i<Array.from(k.char).length;i++){
   const id=round.chosen[i];studioButton(id===undefined?'＿':round.tiles[id].char,()=>{if(studio===round&&round.index===index&&!round.answered&&id!==undefined){round.chosen.splice(i,1);renderWordTiles()}},display).disabled=id===undefined;
 }
 opts.append(display);const row=document.createElement('div');row.className='word-tiles';
 for(const tile of round.tiles){
   const b=studioButton(tile.char,()=>{if(studio===round&&round.index===index&&!round.answered&&!round.chosen.includes(tile.id)&&round.chosen.length<Array.from(k.char).length){round.chosen.push(tile.id);renderWordTiles()}},row);b.disabled=round.chosen.includes(tile.id);
 }
 opts.append(row);const check=$('practiceActions').children[0];if(check)check.disabled=round.chosen.length!==Array.from(k.char).length;
}
function studioAnswer(ok,skipped=false){
 const round=studio;if(!round||round.answered||round.finished)return;const index=round.index,k=round.questions[index];
 round.answered=true;if(ok===true)round.correct++;
 $('practiceProgress').value=index+1;
 $('practiceFeedback').textContent=skipped?'Skipped · '+k.char+' · '+k.sound:ok===null?'Compare with '+k.char+' ('+k.sound+').':(ok?'Correct! ':'Keep practising. ')+k.char+' · '+k.sound+(k.meaning?' · '+k.meaning:'');
 if(round.mode==='writing'){guideVisible=true;updateWritingGuide()}
 for(const b of $('practiceOptions').querySelectorAll('button,input'))b.disabled=true;
 if(ok!==null)playEffect(ok?'correct':'gentle');
 const actions=$('practiceActions');actions.replaceChildren();studioButton(index+1===round.questions.length?'Finish':'Next',()=>{if(studio!==round||round.index!==index||!round.answered||round.finished)return;round.index++;if(round.index===round.questions.length)finishStudio();else studioQuestion()},actions);
}
function finishStudio(){
 const round=studio;if(!round||round.finished)return;round.finished=true;
 $('practiceWriting').hidden=true;$('practiceOptions').replaceChildren();$('practiceCount').textContent='Practice complete';
 $('practiceInstruction').textContent='おつかれさま！';
 $('practicePrompt').textContent=round.mode==='writing'?round.questions.length+' characters visited':round.correct+' / '+round.questions.length+' correct';
 $('practiceFeedback').textContent='A little practice goes a long way. No study rewards or mastery changes.';
 $('practiceActions').replaceChildren();studioButton('Practice again',()=>{if(studio!==round)return;const mode=round.mode;studio=null;startStudio(mode)},$('practiceActions'));studioButton('Choose another mode',studioMenu,$('practiceActions'));
 playEffect('complete');
}
function updateWritingGuide(){
 $('writingGuide').hidden=!guideVisible;$('writingToggle').textContent=guideVisible?'Hide guide':'Show guide';$('writingToggle').setAttribute('aria-pressed',String(guideVisible));
}
function drawWriting(){
 const canvas=$('writingCanvas'),ctx=canvas.getContext?.('2d');if(!ctx)return;
 const w=canvas.width,h=canvas.height;ctx.clearRect(0,0,w,h);const ink=resolveTheme(state.themePreferences,systemTheme.matches,enabledModThemes(modRecord.library)).tokens.text;ctx.strokeStyle=ink;ctx.fillStyle=ink;ctx.lineWidth=5;ctx.lineCap='round';ctx.lineJoin='round';
 for(const stroke of writingStrokes){
   if(!stroke.length)continue;ctx.beginPath();ctx.moveTo(stroke[0].x*w,stroke[0].y*h);
   for(const p of stroke.slice(1))ctx.lineTo(p.x*w,p.y*h);
   if(stroke.length===1){ctx.arc(stroke[0].x*w,stroke[0].y*h,2.5,0,Math.PI*2);ctx.fill()}else ctx.stroke();
 }
}
const listeningChallenge=mountListeningChallenge(createListeningAudio(synth,window.SpeechSynthesisUtterance,()=>({allowed:!state.quiet&&!state.focus.active&&!document.hidden,volume:state.volume,voice:state.voice})),studioMenu);
 const conversationPractice=mountConversation(createListeningAudio(synth,window.SpeechSynthesisUtterance,()=>({allowed:!state.quiet&&!state.focus.active&&!document.hidden,volume:state.volume,voice:state.voice})),studioMenu);
 $('challengeWords').onclick=()=>listeningChallenge.start('word');
 $('challengeSentences').onclick=()=>listeningChallenge.start('sentence');
 document.addEventListener('visibilitychange',()=>{if(document.hidden){listeningChallenge.interrupt();conversationPractice.interrupt()}else{listeningChallenge.refresh();conversationPractice.refresh()}});
 function initStudio(){
 const canvas=$('writingCanvas');
 canvas.onpointerdown=e=>{if(!studio||studio.mode!=='writing'||studio.answered||writingPointer!==null)return;e.preventDefault();writingPointer=e.pointerId;activeStroke=[pointOnPad(e,canvas.getBoundingClientRect())];writingStrokes.push(activeStroke);canvas.setPointerCapture?.(e.pointerId);drawWriting()};
 canvas.onpointermove=e=>{if(!activeStroke||e.pointerId!==writingPointer)return;e.preventDefault();activeStroke.push(pointOnPad(e,canvas.getBoundingClientRect()));drawWriting()};
 const end=e=>{if(e.pointerId!==writingPointer)return;activeStroke=null;writingPointer=null};canvas.onpointerup=end;canvas.onpointercancel=end;canvas.onlostpointercapture=end;
 $('writingUndo').onclick=()=>{if(studio?.mode==='writing'&&!studio.answered){writingStrokes.pop();activeStroke=null;writingPointer=null;drawWriting()}};
 $('writingClear').onclick=()=>{if(studio?.mode==='writing'&&!studio.answered){writingStrokes=[];activeStroke=null;writingPointer=null;drawWriting()}};
 $('writingToggle').onclick=()=>{guideVisible=!guideVisible;updateWritingGuide()};
 $('practiceOpen').onclick=()=>{if(session||document.querySelector('dialog[open]'))return;studioBrowseAll=false;$('practiceDialog').showModal();studioMenu()};
 $('studioShowAll').onclick=()=>{if(!$('practiceDialog').open||$('practiceMenu').hidden)return;studioBrowseAll=!studioBrowseAll;studioMenu()};
 $('practiceBack').onclick=studioMenu;$('communityBack').onclick=studioMenu;$('communityReveal').onclick=()=>{if(communityStudy&&communityStudy.revision===modRevision){communityStudy.revealed=true;renderCommunityStudy()}};$('communityNext').onclick=()=>{const round=communityStudy;if(!round||round.revision!==modRevision||!round.revealed&&round.index<round.deck.cards.length)return;if(round.index>=round.deck.cards.length)round.index=0;else round.index++;round.revealed=false;renderCommunityStudy()};
 $('practiceClose').onclick=()=>{listeningChallenge.reset();conversationPractice.reset();$('practiceDialog').close();communityStudy=null;studio=null;activeStroke=null;writingPointer=null};
 $('practiceDialog').onclose=()=>{if(!$('practiceDialog').open){listeningChallenge.reset();conversationPractice.reset();communityStudy=null;studio=null;activeStroke=null;writingPointer=null}};
}
initStudio();

/* Scoped keyboard commands: native Tab, Enter and Space remain available. */
function studyKeys(e){
 if(e.defaultPrevented||e.repeat||e.isComposing||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey||!session?.questions||session.completed&&card.classList.contains('completed')||document.querySelector('dialog[open]'))return;
 if(e.target?.closest?.('input,textarea,select,[contenteditable="true"]'))return;
 if(!session.answered&&!session.introducing&&/^[1-4]$/.test(e.key)){
   const target=panel.querySelectorAll('.quiz-option')[Number(e.key)-1];
   if(target&&!target.disabled){e.preventDefault();target.onclick()}
 }else if(e.key.toLowerCase()==='r'){
   const k=session.questions[session.index];if(k&&(session.answered||session.introducing||$('quizPrompt').firstElementChild?.className==='quiz-listen')){e.preventDefault();speak(k.char,true)}
 }
}
document.addEventListener('keydown',studyKeys);

/* Focus is independent of study and care, and never changes the user's quiet setting. */
let focusMessage='';
function formatFocus(seconds){return Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0')}
function renderFocus(){
 const f=state.focus,a=f.active,remaining=focusRemaining(f),label=a?.kind==='work'?'Focusing together':a?.kind==='rest'?'Taking a break':a?.kind==='quiet'?'Quiet company':'Ready when you are.';
 const time=a?.kind==='quiet'?'∞':formatFocus(remaining??f.work*60);
 if($('focusTime').textContent!==time)$('focusTime').textContent=time;
 const message=focusMessage||label;if($('focusStatus').textContent!==message)$('focusStatus').textContent=message;
 $('focusSetup').hidden=!!a;$('focusActive').hidden=!a;$('focusMini').hidden=!a;
 $('focusMiniTime').textContent=time;$('focusSessions').textContent=f.sessions;$('focusMinutes').textContent=f.minutes;
 $('pet').dataset.focus=a?.kind||'';
}
function resumeNormalCompanionship(){lastTalk=lastInvite=Date.now();lastPeriod=period()}
function focusTick(){
 const completed=finishFocus(state.focus);if(completed){
   const gain=completed.kind==='work'?gainFriendship('focus',2):0;
   focusMessage=completed.kind==='work'?'Focus complete! '+completed.minutes+' min'+(gain?' · +'+gain+' friendship XP':'')+'. Take a break when ready.':'Break complete. Ready for another focus session?';
   resumeNormalCompanionship();save();if(!state.quiet&&!document.hidden){say(completed.kind==='work'?['おつかれさま！','Otsukaresama!','Great work! Time for a break.']:['また がんばろう！','Mata ganbarou!','Ready to focus again?']);playEffect('complete')}
 }
 renderFocus();
}
function beginFocus(kind){
 if(session||state.rewards.pending){focusMessage='Finish the current quiz or commitment first.';renderFocus();return false}
 if(!startFocus(state.focus,kind))return false;
 focusMessage='';startupGreeting=null;clearTimeout(speechWatchdog);++speechGeneration;synth?.cancel();reactionPlayer.stop();effectsPlayer.stop();hideBubble();$('petReactions').replaceChildren();save();renderFocus();return true
}
function initFocus(){
 const f=state.focus;
 $('focusWork').value=f.work;$('focusRest').value=f.rest;
 const update=()=>{const normalized=normalizeFocus({...f,work:Number($('focusWork').value),rest:Number($('focusRest').value)});f.work=normalized.work;f.rest=normalized.rest;$('focusWork').value=f.work;$('focusRest').value=f.rest;save();renderFocus()};
 $('focusWork').onchange=$('focusRest').onchange=update;
 for(const minutes of [15,25,50,60])$('focus'+minutes).onclick=()=>{$('focusWork').value=minutes;update()};
 $('focusOpen').onclick=$('focusMiniOpen').onclick=()=>{focusTick();if(!$('focusDialog').open)$('focusDialog').showModal()};
 $('focusClose').onclick=()=>$('focusDialog').close();
 $('focusStart').onclick=()=>{update();beginFocus('work')};$('focusBreak').onclick=()=>{update();beginFocus('rest')};$('focusQuiet').onclick=()=>beginFocus('quiet');
 $('focusEnd').onclick=()=>{if(stopFocus(f)){focusMessage='Session ended. No penalty.';resumeNormalCompanionship();save();renderFocus()}};
 focusTick();setInterval(focusTick,1000);
}
initFocus();

/* Phase 2: local identity draft, explicit save/cancel, no gameplay mutation. */
function companionName(){return profileVersionSupported(state.profile)&&typeof state.profile?.name==='string'?state.profile.name:'Miguru'}
function renderProfileAge(){if(window.miguruDesktop)renderDesktopIdentity();
 const p=state.profile;
 if(!profileVersionSupported(p)||!p){$('profileAge').textContent='Unavailable';$('profileBirthday').textContent='';$('profileAgeNote').textContent='This profile needs a newer version.';return}
 const age=profileAge(p);
 $('profileAge').textContent=age+' '+(age===1?'day':'days');
 $('profileBirthday').textContent=(p.ageBasis==='recorded'?'Birthday: ':p.ageBasis==='estimated'?'Earliest recorded date: ':'Age tracking began: ')+p.createdDay;
 $('profileAgeNote').textContent=p.ageBasis==='estimated'?'Estimated minimum age · original birthday unknown':p.ageBasis==='tracking-started'?'Original birthday unknown':'Age increases each calendar day';
}
function renderProfileIdentity(){if(window.miguruDesktop)renderDesktopIdentity();
 const name=companionName();
 $('companionHeading').textContent='Miguru';
 $('profileNameDisplay').textContent=name;
 $('pet').setAttribute('aria-label','Pet '+name);
 $('feedLabel').textContent='Study & feed '+name;
 $('shopHeading').textContent=name+'’s shop';
 $('shopCaption').textContent='Little treasures for '+name+'.';
 renderMood();renderAppearance();renderProfileAge();
}
function updateProfileCustomFields(){
 $('profileGenderCustomRow').hidden=$('profileGender').value!=='custom';
 $('profilePronounsCustomRow').hidden=$('profilePronouns').value!=='custom';
}
let profileNameSuggestion=null;
function resetNameSuggestion(){profileNameSuggestion=null}
function generateProfileName(){
 if(replacingSave||!$('profileDialog').open||$('profileForm').hidden||$('profileFields').disabled)return;
 profileNameSuggestion=suggestCompanionName({current:$('profileName').value,saved:state.profile.name,previous:profileNameSuggestion?.name});
 $('profileName').value=profileNameSuggestion.name;
}
function editProfile(){if($('profileFields').disabled)return;$('profileForm').hidden=false;$('profileInfo').hidden=true;$('profileName').focus()}
function randomiseProfile(){
 if($('profileForm').hidden||$('profileFields').disabled||replacingSave)return;
 generateProfileName();
 for(const id of ['profileGender','profilePronouns','profilePersonality','profileDialogue','soundPack','voicePack','animationPack','roomPack','profileAppearance']){
 const field=$(id),choices=Array.from(field.children).filter(o=>!o.disabled&&!/Unavailable/.test(o.textContent)&&!['custom','core:custom'].includes(o.value));
 if(choices.length)field.value=choices[Math.floor(Math.random()*choices.length)].value;
 }
 $('profilePersonality').onchange();updateProfileCustomFields();renderPersonalityDraft();
}
function openProfile(){
 if($('profileDialog').open)return;
 const p=state.profile,supported=profileVersionSupported(p)&&!!p;
 $('profileFields').disabled=!supported;$('profileSave').disabled=!supported;
 $('profileNotice').textContent=supported?'':'This profile was made with a newer version. Its data is preserved.';
 $('profileForm').hidden=true;$('profileInfo').hidden=false;$('profileEdit').disabled=!supported;
 $('profileAppearance').replaceChildren();for(const form of availableForms())$('profileAppearance').append(new Option(form.name,form.id));if(!availableForms().some(f=>f.id===state.appearance))$('profileAppearance').append(new Option('Unavailable (preserved)',state.appearance));$('profileAppearance').value=state.appearance;
 resetNameSuggestion();$('profileName').value=supported?p.name:'';
 $('profileGender').value=supported?p.gender:'unspecified';
 $('profilePronouns').value=supported?p.pronouns:'it/its';
 $('profileGenderCustom').value=supported?p.customGender:'';
 $('profilePronounsCustom').value=supported?p.customPronouns:'';
 updateProfileCustomFields();renderProfileIdentity();
 const traits=$('profileTraits');traits.replaceChildren();$('personalityFields').disabled=!supported;const select=$('profilePersonality');select.replaceChildren();for(const preset of [...PERSONALITIES,...availableModPersonalities()])select.append(new Option(preset.name+(preset.packName?' · '+preset.packName:''),preset.id));if(supported&&!selectedPersonality(p.personality))select.append(new Option('Unavailable personality (preserved)',p.personality));select.value=supported?p.personality:'core:classic';
 const dialogue=$('profileDialogue');dialogue.replaceChildren();dialogue.append(new Option('Default dialogue','core:default'));const dialogueChoices=activeBehaviorPacks(modRecord.library,'dialogue');for(const pack of dialogueChoices)dialogue.append(new Option(pack.name+' · '+pack.packName,pack.id));const savedDialogue=supported?p.dialoguePack||'core:default':'core:default';if(savedDialogue!=='core:default'&&!dialogueChoices.some(d=>d.id===savedDialogue))dialogue.append(new Option('Unavailable dialogue (preserved)',savedDialogue));dialogue.value=savedDialogue;for(const kind of MEDIA_KINDS){const field=$(kind+'Pack');field.replaceChildren(new Option('Built-in / default','core:default'));const choices=activeMedia(modRecord.library,kind);for(const item of choices)field.append(new Option(item.name+' · '+item.packName,item.id));const ref=supported?p[kind+'Pack']||'core:default':'core:default';if(ref!=='core:default'&&!choices.some(item=>item.id===ref))field.append(new Option('Unavailable (preserved)',ref));field.value=ref;}const roomField=$('roomPack');roomField.replaceChildren(new Option('Default room','core:default'));const rooms=activeStudyRoom(modRecord.library,'room');for(const room of rooms)roomField.append(new Option(room.name+' · '+room.packName,room.id));const roomRef=supported?p.roomPack||'core:default':'core:default';if(roomRef!=='core:default'&&!rooms.some(room=>room.id===roomRef))roomField.append(new Option('Unavailable room (preserved)',roomRef));roomField.value=roomRef;
 if(supported)for(const [key,value] of Object.entries(TRAIT_DEFAULTS)){
   const row=document.createElement('div'),label=document.createElement('label'),meter=document.createElement('input'),readout=document.createElement('small');meter.type='range';meter.min=0;meter.max=100;meter.step=1;meter.value=p.traits[key];meter.dataset.trait=key;meter.setAttribute('aria-label',TRAIT_INFO[key].label);label.textContent=TRAIT_INFO[key].label;label.append(meter);readout.textContent=p.traits[key]+'/100 · '+TRAIT_INFO[key].description;meter.oninput=()=>{select.value='core:custom';readout.textContent=meter.value+'/100 · '+TRAIT_INFO[key].description;renderPersonalityDraft()};row.append(label,readout);traits.append(row);
 }
 renderPersonalityDraft();for(const [id,field] of [['profileInfoGender','profileGender'],['profileInfoPronouns','profilePronouns'],['profileInfoPersonality','profilePersonality'],['profileInfoDialogue','profileDialogue']]){const el=$(field);$(id).textContent=!supported?'Unavailable':el.value==='custom'?(field==='profileGender'?p.customGender:p.customPronouns):Array.from(el.children).find(o=>o.value===el.value)?.textContent||el.value}
 $('profileDialog').showModal();$('profileEdit').focus();
}
function closeProfile(){$('profileDialog').close()}
function initProfile(){
 $('profileGenerateName').onclick=generateProfileName;$('profileEdit').onclick=editProfile;$('profileRandomise').onclick=randomiseProfile;
 $('profileOpen').onclick=openProfile;$('profileClose').onclick=$('profileCancel').onclick=closeProfile;
 $('profileGender').onchange=$('profilePronouns').onchange=updateProfileCustomFields;$('profilePersonality').onchange=()=>{const preset=selectedPersonality($('profilePersonality').value);if(preset&&preset.id!=='core:custom')for(const row of $('profileTraits').children){const meter=row.children[0].children[0];meter.value=preset.traits[meter.dataset.trait];row.children[1].textContent=meter.value+'/100 · '+TRAIT_INFO[meter.dataset.trait].description}renderPersonalityDraft()};$('profileDialogue').onchange=renderPersonalityDraft;$('personalityPreview').onclick=()=>{const draft={version:1,personality:$('profilePersonality').value,dialoguePack:$('profileDialogue').value,traits:readPersonalityDraft()};const event=$('profilePreviewEvent').value||'pet';const base=({pet:lines.pet,chatter:lines.talk,arrival:openingGreeting(),correct:['すごい！','Sugoi!','Amazing!'],encourage:['だいじょうぶ！','Daijōbu!','It’s okay!']})[event]||lines.pet;const line=behaviorLine(draft,event,base,{force:true,level:friendshipLevel(state.friendship)});$('personalitySample').textContent=line.join(' · ')};
 $('profileForm').onsubmit=e=>{
   e.preventDefault();if(replacingSave||$('profileForm').hidden||!$('profileDialog').open||!profileVersionSupported(state.profile)||!state.profile)return;
   if(($('profileGender').value==='custom'&&!$('profileGenderCustom').value.trim())||($('profilePronouns').value==='custom'&&!$('profilePronounsCustom').value.trim())){$('profileNotice').textContent='Enter a custom label or choose another option.';return}
   const next=normalizeProfile({...state.profile,...Object.fromEntries(MEDIA_KINDS.map(kind=>[kind+'Pack',$(kind+'Pack').value])),roomPack:$('roomPack').value,personality:$('profilePersonality').value,dialoguePack:$('profileDialogue').value,traits:readPersonalityDraft(),name:$('profileName').value,gender:$('profileGender').value,customGender:$('profileGenderCustom').value,pronouns:$('profilePronouns').value,customPronouns:$('profilePronounsCustom').value});
   const appearance=$('profileAppearance').value;const candidate={...state,profile:next,appearance};
   if(!saveStore.write(candidate)){$('profileNotice').textContent='Saving unavailable. Your existing profile is unchanged.';return}
   stopModMedia();state.profile=next;state.appearance=appearance;renderRoomDecoration();renderProfileIdentity();closeProfile();
 };
 renderProfileIdentity();
}
initProfile();

function availableModPersonalities(){return activeBehaviorPacks(modRecord.library,'personality')}
function selectedPersonality(id){return personalityPreset(id,availableModPersonalities())}
function behaviorLine(profile,event,base,options={}){const custom=modDialogueLine(profile,event,null,modRecord.library,options);return custom||personalityLine(profile,event,base,{...options,extra:availableModPersonalities()})}
function characterLine(event,base,previous=''){return state.expressiveBehavior?behaviorLine(state.profile,event,base,{previous,level:friendshipLevel(state.friendship)}):base}
function characterArrival(base){const extra=characterLine('arrival',null);return extra?base.map((text,i)=>text+' '+extra[i]):base}
function readPersonalityDraft(){return Object.fromEntries(Array.from($('profileTraits').children,row=>{const meter=row.children[0].children[0];return [meter.dataset.trait,Number(meter.value)]}))}
function renderPersonalityDraft(){const preset=selectedPersonality($('profilePersonality').value);$('personalityDescription').textContent=preset?.description||'Unavailable content; your saved reference is preserved.';$('personalitySample').textContent='Preview a reaction or greeting.';const dialogue=$('profileDialogue').value;const exists=activeBehaviorPacks(modRecord.library,'dialogue').some(d=>d.id===dialogue);$('dialogueDescription').textContent=dialogue==='core:default'?'Use the existing personality dialogue.':exists?'Custom phrases mix into normal reactions. Unlisted events use the usual dialogue.':'Unavailable pack; default dialogue is used until it returns.';$('personalityPreview').disabled=(!preset&&!exists)||$('personalityFields').disabled}

/* Phase 4: appearance preferences belong to this device, not the companion identity. */
const systemTheme=matchMedia('(prefers-color-scheme: dark)');
function renderTheme(){
 const prefs=state.themePreferences,theme=applyTheme(document.documentElement,prefs,systemTheme.matches,enabledModThemes(modRecord.library));
 for(const tile of $('themeChoices').children)tile.setAttribute('aria-pressed',String(tile.dataset.palette===prefs.palette));
 for(const tile of $('styleChoices').children)tile.setAttribute('aria-pressed',String(tile.dataset.style===prefs.style));
 $('jpFont').value=prefs.jpFont||'default';$('latinFont').value=prefs.latinFont||'default';
 const style=UI_STYLES.find(x=>x.id===prefs.style);
 const missing=prefs.palette!=='system'&&![...THEMES,...enabledModThemes(modRecord.library)].some(t=>t.id===prefs.palette);
 $('themeSummary').textContent=(missing?'Unavailable theme (using Light)':prefs.palette==='system'?'System · '+theme.name:theme.name)+' · '+style.name+(prefs.style==='manga'?' (black & white; palette retained)':'');
}
function selectTheme(changes){
 if(replacingSave)return false;
 const next=normalizeThemePrefs({...state.themePreferences,...changes});
 if(!saveStore.write({...state,themePreferences:next})){$('themeNotice').textContent='Saving unavailable. Your theme is unchanged.';return false}
 state.themePreferences=next;$('themeNotice').textContent='Theme saved on this device.';renderTheme();return true
}
function renderPaletteChoices(){
 const list=$('themeChoices');list.replaceChildren();
 for(const t of [{id:'system',name:'System (automatic)',tokens:resolveTheme({palette:'system'},systemTheme.matches).tokens},...THEMES,...enabledModThemes(modRecord.library)]){
   const tile=document.createElement('button'),swatches=document.createElement('span'),label=document.createElement('strong');tile.type='button';tile.className='theme-choice';tile.dataset.palette=t.id;
   swatches.className='theme-swatches';swatches.setAttribute('aria-hidden','true');for(const k of ['bg-start','surface','accent','text']){const dot=document.createElement('span');dot.style.setProperty('background',t.tokens[k]);swatches.append(dot)}label.textContent=t.name+(t.packName?' · '+t.packName:'');tile.append(swatches,label);tile.onclick=()=>selectTheme({palette:t.id});list.append(tile);
 }
}
function initThemes(){
 renderPaletteChoices();const styles=$('styleChoices');
 for(const style of UI_STYLES){const tile=document.createElement('button');tile.type='button';tile.className='ui-style-choice';tile.dataset.style=style.id;tile.textContent=style.name;tile.style.setProperty('border-radius',Math.round(16*style.radius)+'px');tile.onclick=()=>selectTheme({style:style.id});styles.append(tile)}
 for(const key of ['jpFont','latinFont'])$(key).onchange=()=>{if(!selectTheme({[key]:$(key).value}))renderTheme()};
 $('fontReset').onclick=()=>selectTheme({jpFont:'default',latinFont:'default'});
 $('themeReset').onclick=()=>selectTheme({palette:'core:light',style:'cute',jpFont:'default',latinFont:'default'});
 systemTheme.addEventListener?.('change',()=>{if(state.themePreferences.palette==='system')renderTheme()});
 renderTheme();
}
initThemes();

/* Phase 7A: separate device-local library; imported gameplay saves never install mods. */
function stopModMedia(){effectsPlayer.stop();reactionPlayer.stop();modMotion?.cancel?.();modMotion=null}
function renderRoomDecoration(){const room=selectedRoom(modRecord.library,state.profile),art=$('roomDecor');art.hidden=!room;if(room){const src=roomArtwork(room);if(art.getAttribute('src')!==src)art.src=src;art.dataset.room=room.id}else{art.removeAttribute('src');art.dataset.room=''}}
function downloadModPackage(pack){try{const blob=new Blob([exportModPackage(pack)],{type:'application/json'}),url=URL.createObjectURL(blob),link=document.createElement('a');link.href=url;link.download=pack.manifest.id+'-v'+pack.manifest.version+'.json';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}catch(e){$('modStatus').textContent='Export failed: '+e.message}}
function renderMods(){
 stopModMedia();renderRoomDecoration();if($('practiceDialog').open&&(communityStudy||!$('practiceMenu').hidden))studioMenu();
 const list=$('modList');list.replaceChildren();const availability=resolveModAvailability(modRecord.library);
 $('modSafeMode').checked=modRecord.library.safeMode;$('modSafeMode').disabled=!!modRecord.error;
 $('modFile').disabled=!!modRecord.error;
 $('modRecovery').hidden=!modRecord.error;
 $('modCount').textContent=modRecord.library.packs.length+' / '+MOD_LIMITS.packs+' packs installed · '+availability.active.size+' active';
 $('modStatus').textContent=modRecord.error||(modRecord.library.safeMode?'Safe mode: all installed packs are inactive.':'Install a theme, cosmetic, behavior, media or study/room pack.');
 for(const entry of modRecord.library.packs){
  const row=document.createElement('div'),title=document.createElement('strong'),info=document.createElement('small'),actions=document.createElement('div'),toggle=document.createElement('button'),remove=document.createElement('button');
  row.className='mod-entry';row.dataset.pack=entry.pack.manifest.id;row.dataset.active=String(availability.active.has(entry.pack.manifest.id));title.textContent=entry.pack.name;
  info.textContent=entry.pack.manifest.id+' · v'+entry.pack.manifest.version+' · '+(entry.pack.themes?entry.pack.themes.length+' theme(s)':entry.pack.forms?entry.pack.forms.length+' skin(s), '+entry.pack.accessories.length+' accessory(s)':entry.pack.personalities?entry.pack.personalities.length+' personality(s), '+entry.pack.dialogues.length+' dialogue set(s)':entry.pack.sounds?entry.pack.sounds.length+' sound, '+entry.pack.voices.length+' voice, '+entry.pack.animations.length+' animation set(s)':entry.pack.decks.length+' learning deck(s), '+entry.pack.rooms.length+' room(s)');
  const status=document.createElement('small');status.className='mod-availability';status.textContent=availability.reasons.get(entry.pack.manifest.id);const details=document.createElement('small');details.className='mod-metadata';details.textContent=entry.pack.workshop?'Author: '+entry.pack.workshop.author+(entry.pack.workshop.tags.length?' · '+entry.pack.workshop.tags.join(', '):'')+(entry.pack.workshop.description?' · '+entry.pack.workshop.description:''):'';details.hidden=!entry.pack.workshop;const download=document.createElement('button');download.type='button';download.className='mod-export';download.textContent='Export pack';download.onclick=()=>downloadModPackage(entry.pack);actions.className='mod-actions';toggle.type=remove.type='button';toggle.className='mod-toggle';remove.className='mod-remove';toggle.textContent=entry.enabled?'Disable':'Enable';toggle.setAttribute('aria-pressed',String(entry.enabled));remove.textContent='Remove';
  toggle.onclick=()=>modifyMods('enable',entry.pack.manifest.id,!entry.enabled);
  remove.onclick=()=>{if(confirm('Remove '+entry.pack.name+' from this device? Your companion progress will not change.'))modifyMods('remove',entry.pack.manifest.id)};
  actions.append(toggle,download,remove);row.append(title,info,status,details,actions);list.append(row);
 }
 renderPaletteChoices();renderTheme();initAppearance();renderMood();
}
function commitMods(next){
 const result=modStore.write(next,modRecord.raw);
 if(!result.ok){$('modStatus').textContent=result.error;$('modSafeMode').checked=modRecord.library.safeMode;return false}
 modRecord=result;modRevision++;renderMods();$('modStatus').textContent=next.safeMode?'Safe mode enabled. Installed packs are preserved.':'Mod library saved.';return true;
}
function modifyMods(action,id,value){
 if(modRecord.error)return false;
 try{return commitMods(changeModLibrary(modRecord.library,action,id,value))}catch(e){$('modStatus').textContent=e.message;return false}
}
let modImporting=false;
async function importThemeMod(){
 const input=$('modFile'),file=input.files?.[0];if(!file||modImporting)return;
 modImporting=true;input.disabled=true;
 try{
  if(file.size>MOD_LIMITS.fileBytes)throw Error('Mod pack exceeds 512 KiB');
  const pack=parseModPack(await file.text()),found=modRecord.library.packs.find(x=>x.pack.manifest.id===pack.manifest.id);
  if(modRecord.error)throw Error(modRecord.error);
  if(found&&!confirm((compareModVersions(pack.manifest.version,found.pack.manifest.version)<0?'Downgrade ':'Replace ')+found.pack.name+' v'+found.pack.manifest.version+' with v'+pack.manifest.version+'?')){$('modStatus').textContent='Replacement cancelled.';return}
  if(commitMods(installModPack(modRecord.library,pack,{replace:!!found})))$('modStatus').textContent='Installed '+pack.name+(!resolveModAvailability(modRecord.library).active.has(pack.manifest.id)?' · '+resolveModAvailability(modRecord.library).reasons.get(pack.manifest.id):'')+(pack.themes?'. Choose its palette in Theme Studio.':pack.forms?'. Choose skins and accessories in Appearance.':pack.personalities?'. Choose personalities and dialogue in Profile.':pack.sounds?'. Choose sound, voice and animation in Profile.':'. Find decks in Practice studio and rooms in Profile.');
 }catch(e){$('modStatus').textContent='Installation rejected: '+e.message}
 finally{modImporting=false;input.value='';input.disabled=!!modRecord.error}
}
function initMods(){
 $('modFile').onchange=importThemeMod;
 $('modSafeMode').onchange=()=>modifyMods('safe',null,$('modSafeMode').checked);
 $('modRecovery').onclick=()=>{if(confirm('Discard the invalid mod library? This does not delete your companion save.'))commitMods(emptyModLibrary())};
 window.addEventListener('storage',event=>{if(event.key==='miguru-mods-v1'||event.key===null){modRecord=modStore.read();modRevision++;renderMods()}});
 renderMods();
}
initMods();

function normalizeVisualForm(value){return isCosmeticRef(value)?value:normalizeAppearance(value)}
function availableForms(){return [...FORMS,...activeCosmetics(modRecord.library,'form')]}
function saveCosmeticSelection(changes){
 if(replacingSave)return false;
 const next={...state,...changes};
 if(!saveStore.write(next)){$('cosmeticStatus').textContent='Saving unavailable; selection unchanged.';return false}
 Object.assign(state,changes);renderAppearance();renderCosmeticChoices();return true
}
function renderCosmeticChoices(){
 const list=$('cosmeticChoices');list.replaceChildren();
 const available=activeCosmetics(modRecord.library,'accessory');
 let unavailable=false;
 for(const slot of COSMETIC_SLOTS){
  const row=document.createElement('label'),select=document.createElement('select');row.textContent=slot[0].toUpperCase()+slot.slice(1);select.dataset.slot=slot;
  function option(value,name){const el=document.createElement('option');el.value=value;el.textContent=name;select.append(el)}
  option('','Use shop equipment');
  for(const item of available.filter(i=>i.slot===slot))option(item.id,item.name+' · '+item.packName);
  const current=state.cosmetics[slot]||'';
  if(current&&!available.some(i=>i.slot===slot&&i.id===current)){option(current,'Unavailable (saved)');unavailable=true}
  select.value=current;select.onchange=()=>saveCosmeticSelection({cosmetics:normalizeCosmetics({...state.cosmetics,[slot]:select.value})});
  row.append(select);list.append(row);
 }
 $('cosmeticStatus').textContent=unavailable?'Unavailable accessories use shop equipment until their pack returns.':'Custom accessories are free visual overrides; shop equipment and rewards are unchanged.';
}

/* Local feedback preview: never transmits reports or reads game save data. */
function initFeedback(){
 const key='miguru-feedback-draft-v1',ids=['feedbackType','feedbackCategory','feedbackDescription','feedbackSteps','feedbackTechnical'];
 const status=message=>{$('feedbackStatus').textContent=message};
 const draft=()=>Object.fromEntries(ids.map(id=>[id,id==='feedbackTechnical'?$(id).checked:$(id).value]));
 try{const saved=JSON.parse(localStorage.getItem(key)||'null');if(saved&&typeof saved==='object')for(const id of ids){if(id==='feedbackTechnical'){if(typeof saved[id]==='boolean')$(id).checked=saved[id]}else if(typeof saved[id]==='string')$(id).value=saved[id].slice(0,id==='feedbackDescription'?4000:2000)}}catch{}
 function store(){try{localStorage.setItem(key,JSON.stringify(draft()));status('Draft saved on this device. Not submitted.')}catch{status('Local draft storage unavailable. Copy or export to keep it.')}}
 for(const id of ids)$(id).oninput=store;
 function report(){const d=draft();if(!d.feedbackDescription.trim()){status('Enter a description first.');return null}return ['Miguru feedback',d.feedbackType,d.feedbackCategory,'Description: '+d.feedbackDescription,'Steps: '+d.feedbackSteps,...(d.feedbackTechnical?['Version: '+(window.miguruDesktop?'1.0.0-beta.6 (renderer 0.9.38)':'0.9.38'),'Platform: '+(navigator.userAgentData?.platform||navigator.platform||'Unknown')]:[])].join('\n')}
 $('feedbackCopy').onclick=async()=>{const value=report();if(!value)return;try{await navigator.clipboard.writeText(value);status('Report copied. Not submitted.')}catch{status('Clipboard unavailable. Use Export report.')}};
 $('feedbackExport').onclick=()=>{const value=report();if(!value)return;const url=URL.createObjectURL(new Blob([value],{type:'text/plain;charset=utf-8'})),link=document.createElement('a');link.href=url;link.download='miguru-feedback.txt';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);status('Report export requested. Not submitted.')};
 $('feedbackClear').onclick=()=>{$('feedbackType').value='bug';$('feedbackCategory').value='General';$('feedbackDescription').value='';$('feedbackSteps').value='';$('feedbackTechnical').checked=true;try{localStorage.removeItem(key);status('Draft cleared.')}catch{status('Draft cleared on screen; local storage unavailable.')}};
}
initFeedback();

/* Native-only view adapter; all modes use the same renderer and save. */
function syncQuizAlert(){
 const pending=session?.phase==='invite',dot=$('tinyQuizDot'),pet=$('pet');
 dot.hidden=!pending;
 $('desktopStudy').textContent=pending?'Quiz ready':'Study';
 if(desktopState?.mode==='icon')pet.setAttribute('aria-label',companionName()+(pending?' — quiz invitation pending. Open compact mode.':' — open compact mode.'));
 else pet.setAttribute('aria-label','Pet '+companionName());
 if(window.miguruDesktop&&desktopAlertSent!==pending){desktopAlertSent=pending;window.miguruDesktop.setQuizAlert(pending).catch(()=>{desktopAlertSent=null})}
}
function renderDesktopIdentity(){
 $('desktopName').textContent=companionName();
 const p=state.profile;const name=profileVersionSupported(p)?personalityPreset(p?.personality)?.name||'Custom companion':'Classic';
 $('desktopIdentity').textContent=name+' · '+(profileVersionSupported(p)&&p?profileAge(p)+' days':'Companion');
}
function showDesktopState(value){
 if(!value)return;desktopState=value;
 $('homeLayout').dataset.desktopMode=value.mode;document.body.dataset.desktopMode=value.mode;
 document.body.dataset.desktopTransparent=String(value.transparent);
 $('desktopCompactTools').hidden=value.mode==='full';$('desktopFloat').hidden=value.mode!=='full';$('desktopSidebar').hidden=value.mode!=='full';
 $('desktopPinned').checked=value.pinned;$('desktopPin').setAttribute('aria-pressed',String(value.pinned));$('desktopPin').hidden=value.mode==='full';$('desktopCollapse').hidden=!['compact','horizontal'].includes(value.mode);
 $('desktopTransparent').checked=value.transparent;$('desktopScale').value=String(value.scale);
 $('desktopCloseTray').checked=value.closeToTray;$('desktopCloseTray').disabled=!value.trayAvailable;
 $('desktopStartup').checked=value.startup;$('desktopStartup').disabled=!value.startupAvailable;
 $('desktopHide').disabled=!value.trayAvailable;
 $('desktopSettingsNote').textContent='Window preferences apply to this device. Startup is available in packaged Windows builds.';
 $('desktopClose').title=value.closeToTray?'Hide to system tray':'Quit Miguru';
 $('desktopModes').hidden=true;renderDesktopIdentity();syncQuizAlert();
}
async function desktopAction(action,value){
 try{const result=await window.miguruDesktop[action](value);showDesktopState(result);return result}
 catch(e){$('desktopSettingsNote').textContent='Desktop setting unavailable. Try again.';return null}
}
async function requestDesktopMode(mode){
 if(!window.miguruDesktop||desktopChanging)return false;
 if(mode!=='full'&&((session&&session.phase!=='invite')||document.querySelector('dialog[open]'))){$('notice').textContent='Finish or close the current activity before changing companion layout.';return false}
 if(desktopState?.mode===mode){$('desktopModes').hidden=true;return true}
 desktopChanging=true;const result=await desktopAction('setMode',mode);desktopChanging=false;return result?.mode===mode;
}
async function desktopOpen(target){if(await requestDesktopMode('full'))$(target).click()}
function initDesktop(){
 const api=window.miguruDesktop;if(!api)return;
 $('desktopChrome').hidden=false;$('desktopSettings').hidden=false;
 api.onState(showDesktopState);api.onRequest(mode=>requestDesktopMode(mode));desktopAction('getState').then(value=>{if(value){checkCommitments();if(value.mode!=='full'&&session&&!(value.mode==='icon'&&session.phase==='invite'))requestDesktopMode('full')}});
 $('desktopModeMenu').onclick=()=>{$('desktopModes').hidden=!$('desktopModes').hidden};
 for(const [id,mode] of [['desktopIcon','icon'],['desktopTiny','tiny'],['desktopPortrait','compact'],['desktopHorizontal','horizontal'],['desktopFull','full']])$(id).onclick=()=>requestDesktopMode(mode);
 $('desktopFloat').onclick=()=>requestDesktopMode(desktopState?.preferredCompact||'compact');
 $('desktopExpand').onclick=()=>requestDesktopMode('full');$('desktopCollapse').onclick=()=>requestDesktopMode('icon');$('desktopResetPosition').onclick=()=>desktopAction('resetPosition');
 $('desktopStudy').onclick=()=>session?.phase==='invite'?requestDesktopMode('full'):desktopOpen('feed');$('desktopTalk').onclick=()=>talk(true);
 $('desktopFocus').onclick=()=>desktopOpen('focusOpen');$('desktopProfile').onclick=()=>desktopOpen('profileOpen');
 $('focusMiniOpen').onclick=()=>desktopOpen('focusOpen');
 for(const [id,target] of [['desktopStudyNav','feed'],['desktopNotebookNav','openNotebook'],['desktopFocusNav','focusOpen'],['desktopProfileNav','profileOpen'],['desktopShopNav','shopOpen'],['desktopStatsNav','statisticsOpen'],['desktopSettingsNav','settings']])$(id).onclick=()=>desktopOpen(target);
 $('desktopHomeNav').onclick=()=>requestDesktopMode('full');
 $('desktopPin').onclick=()=>desktopAction('setPinned',!desktopState?.pinned);
 $('desktopPinned').onchange=()=>desktopAction('setPinned',$('desktopPinned').checked);
 $('desktopTransparent').onchange=()=>desktopAction('setTransparent',$('desktopTransparent').checked);
 $('desktopScale').onchange=()=>desktopAction('setScale',Number($('desktopScale').value));
 $('desktopCloseTray').onchange=()=>desktopAction('setCloseToTray',$('desktopCloseTray').checked);
 $('desktopStartup').onchange=()=>desktopAction('setStartup',$('desktopStartup').checked);
 $('desktopMinimize').onclick=()=>desktopAction('minimize');
 $('desktopClose').onclick=()=>desktopAction(desktopState?.closeToTray?'hide':'quit');
 $('desktopHide').onclick=()=>desktopAction('hide');$('desktopQuit').onclick=()=>desktopAction('quit');
 const pet=$('pet');let gesture=null;
 pet.onpointerdown=e=>{if(desktopState?.mode!=='icon'){desktopPointerClick=false;return}if(e.button!==0||gesture)return;desktopPointerClick=true;e.preventDefault();pet.focus();try{pet.setPointerCapture?.(e.pointerId)}catch{}gesture={id:e.pointerId,ready:api.iconDragStart().catch(()=>null)}};
 pet.onpointermove=e=>{if(gesture?.id!==e.pointerId)return;e.preventDefault();api.iconDragMove().catch(()=>{})};
 pet.onpointerup=async e=>{if(gesture?.id!==e.pointerId)return;e.preventDefault();const current=gesture;gesture=null;const started=await current.ready;const result=await api.iconDragEnd().catch(()=>null);if(started&&result&&!result.cancelled&&!result.dragged&&desktopState?.mode==='icon')requestDesktopMode(desktopState.preferredCompact||'compact')};
 const cancel=e=>{if(gesture?.id!==e.pointerId)return;gesture=null;api.iconDragCancel().catch(()=>{})};pet.onpointercancel=pet.onlostpointercapture=cancel;
 pet.ondragstart=e=>{if(desktopState?.mode==='icon')e.preventDefault()};

}
initDesktop();
