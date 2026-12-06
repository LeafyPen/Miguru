import {normalizeFreeChest,freeChestStatus,claimFreeChest} from './rewards.js?v=0976';
import {DAILY_ACTIVITY_TYPES,normalizeDailyActivities,recordDailyActivity,dailyActivitySnapshot} from './daily-activities.js?v=0975';
import {normalizeMusic,createBackgroundMusic} from './music.js?v=0974';
import {createExplanationRuntime,composeDialogue,creatorDialogue} from './explanation-runtime.js?v=0970';
import {LANGUAGES,createLanguagePreferenceStore,languageChoices,resolveLanguagePreferences} from './language-catalog.js?v=0951';
import {createLocaleRuntime} from './locale-runtime.js?v=0979';
const languagePreferenceStore=createLanguagePreferenceStore(()=>localStorage);
const localeRuntime=createLocaleRuntime(languagePreferenceStore.read());
const explanationRuntime=createExplanationRuntime(localeRuntime.effective.explanations);
const uiMessages=localeRuntime.translator;const uiText=uiMessages.t;
if(typeof document.querySelectorAll==='function')localeRuntime.apply(document,{version:'0.9.79'});
import {suggestCompanionName} from './name-generator.js?v=0933';
import {normalizeStudyFocus,studyFocusView} from './study-focus.js?v=0932';import {weeklyRecap} from './weekly-recap.js?v=0932';import {mountLearningPath} from './learning-path-ui.js?v=0970';import {mountConversation} from './conversation-ui.js?v=0955';import {createListeningAudio} from './listening-audio.js?v=0932';import {mountListeningChallenge} from './listening-ui.js?v=0956';import {normalizeGrammarProgress} from './grammar.js?v=0932';import {mountGrammar} from './grammar-notebook.js?v=0963';import {normalizeKanjiProgress} from './kanji.js?v=0932';import {mountKanji} from './kanji-notebook.js?v=0963';import {normalizePersonalWords,addPersonalWord} from './personal-words.js?v=0932';import {mountPersonalWords} from './personal-notebook.js?v=0963';import {dailyWord} from './daily-word.js?v=0932';import {lines,greeting,chatter,petLines,returnLines,pick,period,openingGreeting} from './dialogue.js?v=0958';import {buildQuiz,grade,options,matches,kana,migrateLearning,MASTERY_MAX,LEARNING_SCHEMA,eligibleKana,kanaChoices} from './learning.js?v=0970';import {mountNotebook} from './notebook.js?v=0970';import {shortWords,QUIZ_TYPES,normalizeStudyPreferences,eligibleWords,wordOptions,chooseFormat,studyQuestions,gradeWord} from './words.js?v=0970';import {DAILY_CAP,POINTS_PER_CORRECT,CHEST_PRICE,ITEMS,normalizeRewards,rollover,award,buy,dueCommitment,markHandled,prepareRewards,grantTestCredit,purchaseReward,finishReveal,openPurchasedChest,EQUIPMENT_SLOTS,equippedItems,equipItem,chestOdds} from './rewards.js?v=0972';import {FRIEND_LEVELS,normalizeFriendship,friendshipLevel,earnFriendship,friendshipPool} from './friendship.js?v=0910';import {ambientMood,contextualChatter,normalizeReactionClips,createReactionPlayer} from './behavior.js?v=0964';import {normalizeStatistics,recordCompletedQuiz,statisticsSnapshot,studyStreaks} from './statistics.js?v=0970';import {MILESTONES,normalizeMilestones,unlockMilestones,milestoneProgress} from './achievements.js?v=0970';import {FORMS,normalizeAppearance,companionForm,accessoryAnchor} from './appearance.js?v=097';import {normalizeEffects,createEffectsPlayer} from './effects.js?v=0932';import {PRACTICE_MODES,practicePool,practiceRound,listeningChoices,wordTiles,pointOnPad} from './practice.js?v=0970';import {createLocalSaveStore} from './storage.js?v=0950';import {normalizeFocus,startFocus,stopFocus,focusRemaining,finishFocus} from './focus.js?v=0910';import {normalizeProfile,profileVersionSupported,profileAge,profileAgeDisplay,normalizeVisualFilters,TRAIT_DEFAULTS} from './profile.js?v=0979';import {createContentRegistry} from './content-registry.js?v=0970';import {PERSONALITIES,TRAIT_INFO,personalityPreset,personalityLine,personalityMotion} from './personality.js?v=0932';import {THEMES,UI_STYLES,normalizeThemePrefs,resolveTheme,applyTheme,customThemeTokens} from './themes.js?v=0979';import {MOD_LIMITS,parseModPack,exportModPackage,emptyModLibrary,installModPack,changeModLibrary,enabledModThemes,createModStore} from './theme-mods.js?v=0970';import {isCosmeticRef,normalizeCosmetics,activeCosmetics,visualEquipment,COSMETIC_SLOTS} from './cosmetic-assets.js?v=0932';import {activeBehaviorPacks,modDialogueLine} from './behavior-mods.js?v=0932';import {MEDIA_KINDS,activeMedia,selectedMedia,mediaVoiceClips} from './media-mods.js?v=0932';let modMotion=null;import {activeStudyRoom,selectedRoom,roomArtwork} from './study-room-mods.js?v=0932';import {resolveModAvailability,compareModVersions} from './workshop-packaging.js?v=0932';const $=id=>document.getElementById(id);const modStore=createModStore(()=>localStorage);let modRecord=modStore.read(),modRevision=0;const saveStore=createLocalSaveStore(()=>localStorage);const defaults={appearance:'slime',expressiveBehavior:true,reactionVoiceMode:'responsive',reactionClips:{},quizPreset:'classic',quizTypes:['character','sound','english'],progressionPreset:'classic',shortWordsEnabled:true,wordRows:5,wordShare:20,wordLearning:{},testChatter:false,ownerName:'',ownerPronunciation:'',autoDismiss:true,bubbleSeconds:3,showJapanese:true,rate:.95,pitch:1.2,poolMode:'auto',activeKana:[],quiet:false,greetingsEnabled:true,welcomeEnabled:true,idleMinutes:15,showRomaji:true,showEnglish:true,fullness:80,happiness:70,affection:0,last:Date.now(),auto:true,volume:.6,voiceMuted:false,musicEnabled:false,musicVolume:.25,learning:{},introDay:'',introCount:0,difficulty:'adaptive',quizLength:5,learningPoolSize:5,inviteInterval:120,pronounce:true,interval:60,voice:''};const originalSave=saveStore.read();let state={...defaults,...originalSave};state.studyFocus=normalizeStudyFocus(originalSave.studyFocus,Object.keys(originalSave).length===0);state.themePreferences=normalizeThemePrefs(originalSave.themePreferences);const contentRegistry=createContentRegistry();state.profile=profileVersionSupported(originalSave.profile)?normalizeProfile(originalSave.profile,originalSave):originalSave.profile;state.activeKana=Array.isArray(state.activeKana)?[...new Set(state.activeKana.filter(ch=>kana.some(k=>k.char===ch)))]:[];if(state.poolMode==='custom'&&!state.activeKana.length)state.poolMode='auto';if(!state.voiceV05){state.rate=.95;state.pitch=1.2;state.voiceV05=true}normalizeMusic(state);state.voiceMuted=state.voiceMuted===true;state.volume=Number.isFinite(state.volume)?Math.max(0,Math.min(1,state.volume)):.6;state.rewards=prepareRewards(state.rewards);state.rewards.freeChest=normalizeFreeChest(originalSave.rewards?.freeChest,Object.keys(originalSave).length===0&&!saveStore.blocked());migrateLearning(state);normalizeStudyPreferences(state);state.friendship=normalizeFriendship(state.friendship,state);state.statistics=normalizeStatistics(state.statistics,state);state.dailyActivities=normalizeDailyActivities(state.dailyActivities);state.milestones=normalizeMilestones(state.milestones,state);state.appearance=normalizeVisualForm(state.appearance);state.cosmetics=normalizeCosmetics(state.cosmetics);normalizeEffects(state);state.focus=normalizeFocus(state.focus);const effectsPlayer=createEffectsPlayer(window.AudioContext||window.webkitAudioContext);let friendToastTimer=0,expressionTimer=0,milestoneTimer=0;const clipPhrases=[...new Set([...friendshipPool({xp:700},'pet',petLines).map(l=>l[0]),...Object.values(TRAIT_INFO).filter(t=>t.pet).map(t=>t.pet[0]),'えへへ、ありがとう。'])];normalizeBehavior(state);const reactionPlayer=createReactionPlayer(window.Audio);reactionPlayer.preload(state.reactionClips);const clamp=x=>Math.max(0,Math.min(100,x));let replacingSave=false;function save(){if(replacingSave)return;if(!saveStore.write(state))$('notice').textContent=uiText('save.unavailable');$('saveRecoveryWarning').hidden=!saveStore.blocked()}function tick(){const now=Date.now();state.fullness=clamp(state.fullness-Math.max(0,now-state.last)/3600000*4);state.last=now;rollover(state.rewards);render();renderRewards();save()}function render(){for(const k of ['fullness','happiness','affection']){$(k).value=state[k];$(k+'Value').textContent=Math.round(state[k])+'%'}renderFriendship();renderMood();renderStudyHome();if($('dailyWordDialog').open)renderDailyWord();renderStatistics();renderProfileAge()}let current=lines.together,unlocked=false,startupGreeting=null;let hideTimer=0,speechGeneration=0,speechWatchdog=0;let session=null;const synth=window.speechSynthesis;function voices(){return synth?synth.getVoices().filter(v=>v.lang.toLowerCase().startsWith('ja')):[]}function loadVoices(){const select=$('voice');select.replaceChildren(new Option(uiText('audio.automaticVoice'),''));for(const v of voices())select.add(new Option(v.name,v.voiceURI));select.value=state.voice;if(select.selectedIndex<0)select.selectedIndex=0}function voiceLevel(){return state.voiceMuted?0:state.volume}
function speak(text=current[0],force=false,onStart=null,onEnd=null,queue=false){
 if(typeof text!=='string')text=current[0];
 if(state.quiet&&!force||!synth||!voices().length||voiceLevel()===0){onStart?.();onEnd?.();if(!state.quiet&&voiceLevel()>0&&(!synth||!voices().length))$('notice').textContent=uiText('audio.noVoice');return}
 const u=new SpeechSynthesisUtterance(text);u.lang='ja-JP';u.voice=voices().find(v=>v.voiceURI===state.voice)||voices()[0];u.volume=voiceLevel();const isKana=kana.some(k=>k.char===text);u.rate=isKana?1:state.rate;u.pitch=isKana?1:state.pitch;
 u.onstart=()=>onStart?.();u.onend=()=>onEnd?.();u.onerror=e=>{if(!['canceled','interrupted'].includes(e.error)){onStart?.();onEnd?.();$('notice').textContent=uiText('audio.failed')}};if(!queue&&(synth.speaking||synth.pending))synth.cancel();synth.speak(u)
}
const dialogueOwnerMetadata=new WeakMap();
function ownerLine(line){if(!state.ownerName.trim())return line;const name=state.ownerName.trim();const addressed=[name+'、'+line[0],name+', '+line[1],name+', '+line[2],(state.ownerPronunciation.trim()||name)+'、'+line[0]];dialogueOwnerMetadata.set(addressed,{line,name});return addressed}
function hideBubble(){clearTimeout(hideTimer);document.querySelector('.bubble').classList.add('dismissed')}
function scheduleHide(){clearTimeout(hideTimer);if(state.autoDismiss)hideTimer=setTimeout(hideBubble,state.bubbleSeconds*1000)}
function say(line,queue=false,pronunciation='',direct=false){
 startupGreeting=null;
 const gen=queue?speechGeneration:++speechGeneration;clearTimeout(hideTimer);clearTimeout(speechWatchdog);const bubble=document.querySelector('.bubble');let shown=false;
 const show=()=>{if(gen!==speechGeneration||shown)return;shown=true;clearTimeout(hideTimer);current=line;['jp','romaji'].forEach((id,i)=>$(id).textContent=line[i]);const addressed=dialogueOwnerMetadata.get(line),display=explanationRuntime.dialogue(addressed?.line||line,addressed?.name||'');$('english').textContent=display.text;$('english').lang=display.lang;applyTranslations();bubble.classList.remove('dismissed');if(!matchMedia('(prefers-reduced-motion: reduce)').matches)bubble.animate?.([{opacity:0,transform:'translateY(5px)'},{opacity:1,transform:'translateY(0)'}],{duration:150})};
 const finish=()=>{if(gen===speechGeneration&&current===line){clearTimeout(speechWatchdog);scheduleHide()}};show();
 if(state.auto&&unlocked&&(!state.quiet||direct)){speechWatchdog=setTimeout(finish,20000);speak(line[3]||line[0],direct,show,()=>{finish();if(pronunciation&&state.pronounce&&gen===speechGeneration)speak(pronunciation,direct,null,null,true)},queue)}else{show();finish();if(pronunciation&&state.pronounce&&unlocked&&(!state.quiet||direct))speak(pronunciation,direct)}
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
  {const display=explanationRuntime.daily(w,'meaning');$('dailyWordMeaning').textContent=display.text;$('dailyWordMeaning').setAttribute('lang',display.lang)}
  $('dailyWordExample').textContent=w.example;
  $('dailyWordExampleReading').textContent=w.exampleReading;
  {const display=explanationRuntime.daily(w,'translation');$('dailyWordTranslation').textContent=display.text;$('dailyWordTranslation').setAttribute('lang',display.lang)}
  $('dailyWordAnswer').hidden=true;$('dailyWordSaveStatus').textContent='';$('dailyWordCard').classList.remove('discovered');
  $('dailyWordReveal').textContent=uiText('daily.reveal');
  $('dailyWordReveal').setAttribute('aria-expanded','false');
 }
 const audio=!!synth&&voices().length>0&&voiceLevel()>0&&!state.focus.active;
 $('dailyWordListen').disabled=!audio;
 $('dailyWordExampleListen').disabled=!audio;
 $('dailyWordAudioNote').textContent=state.focus.active?uiText('daily.audioPaused'):audio?uiText('daily.audioReady'):uiText('daily.audioUnavailable');
}
function commitPersonalWords(next){if(replacingSave)return false;const candidate={...state,personalWords:next};if(!saveStore.write(candidate))return false;state.personalWords=next;return true}
function personalAudioAvailable(){return !!synth&&voices().length>0&&voiceLevel()>0&&!state.focus.active}
function initDailyWord(){
 $('dailyWordOpen').onclick=()=>{if(session||document.querySelector('dialog[open]'))return;renderDailyWord(true);$('dailyWordDialog').showModal()};
 $('dailyWordSave').onclick=()=>{renderDailyWord();try{const w=displayedDailyWord?.word;if(!w)throw Error('Daily word unavailable.');const next=addPersonalWord(state.personalWords,{written:w.written,reading:w.reading,meaning:w.meaning,note:w.example+' · '+w.translation});if(!commitPersonalWords(next))throw Error('Saving unavailable.');$('dailyWordSaveStatus').textContent=uiText('daily.saved')}catch(e){$('dailyWordSaveStatus').textContent=e.message}};
 $('dailyWordClose').onclick=()=>$('dailyWordDialog').close();
 $('dailyWordReveal').onclick=()=>{renderDailyWord();const reveal=$('dailyWordAnswer').hidden;$('dailyWordAnswer').hidden=!reveal;$('dailyWordReveal').textContent=reveal?uiText('daily.hide'):uiText('daily.reveal');$('dailyWordReveal').setAttribute('aria-expanded',String(reveal));$('dailyWordCard').classList.toggle('discovered',reveal);if(reveal){completeDailyActivity('word');renderDailyActivities();save()}};
 $('dailyWordListen').onclick=()=>{renderDailyWord();if(!$('dailyWordListen').disabled&&displayedDailyWord)speak(displayedDailyWord.word.reading,true)};
 $('dailyWordExampleListen').onclick=()=>{renderDailyWord();if(!$('dailyWordExampleListen').disabled&&displayedDailyWord&&!$('dailyWordAnswer').hidden)speak(displayedDailyWord.word.exampleReading,true)};
}
initDailyWord();
 mountLearningPath(()=>state,()=>!session&&!document.querySelector('dialog[open]'),target=>{if(session||document.querySelector('dialog[open]'))return;if(target==='practice')$('practiceOpen').click();else if(target==='daily')$('dailyWordOpen').click();else{$('openNotebook').click();if($(target).hidden)$('notebookShowAll').click();$(target).click()}},()=>state.studyFocus,uiText);
 

let lastChatterJapanese='',lastTalk=Date.now();function talk(manual=false){if(session||(!manual&&(state.quiet||state.focus.active||document.hidden)))return;if(manual===true){gainFriendship('talk',2);completeDailyActivity('talk');renderDailyActivities();save()}const pool=friendshipPool(state.friendship,'chatter',chatter);const base=state.expressiveBehavior?contextualChatter(state,pool,lastChatterJapanese):pick(pool,current);const line=state.expressiveBehavior&&ambientMood(state)!=='hungry'&&ambientMood(state)!=='gentle'?characterLine('chatter',base,lastChatterJapanese):base;lastChatterJapanese=line[0];say(friendshipLevel(state.friendship)>=3?ownerLine(line):line,false,'',manual===true);lastTalk=Date.now()}document.addEventListener('click',e=>{if(unlocked)return;unlocked=true;const arrival=startupGreeting;startupGreeting=null;if(!arrival||current!==arrival)return;const competing=e.target.closest('#pet, #feed, #talk, #speak, #test, #effectsPreview, #quietToggle, #endPractice, #dailyWordOpen, #dailyWordListen, #dailyWordExampleListen, #practiceOpen, #challengePlay, #challengeSlow');if(state.auto&&!state.quiet&&!competing)say(arrival);else scheduleHide()},{capture:true});$('pet').onclick=()=>{state.affection=clamp(state.affection+2);state.happiness=clamp(state.happiness+3);react('happy');gainFriendship('pet',1);completeDailyActivity('pet');playEffect('pet');showExpression('pet');petReaction();render();save()};$('feed').onclick=()=>{if(!session)startQuiz()};$('talk').onclick=()=>talk(true);$('speak').onclick=()=>{clearTimeout(hideTimer);speak(current[3]||current[0],true,null,scheduleHide)};$('test').onclick=()=>{if(session)return;say(ownerLine(greeting()),false,'',true);if(!state.auto)speak(current[3]||current[0],true)};$('settings').onclick=()=>{if(!$('settingsDialog').open){renderSaveHistory();showSettingsPage();$('settingsDialog').showModal()}};$('settingsClose').onclick=()=>{$('settingsDialog').close();renderStudyHome()};$('settingsDialog').onclose=()=>renderStudyHome();for(const k of ['auto','volume','interval','voice','difficulty','quizLength','learningPoolSize','inviteInterval','pronounce','greetingsEnabled','welcomeEnabled','idleMinutes','showRomaji','showEnglish','rate','pitch','autoDismiss','bubbleSeconds','showJapanese','ownerName','ownerPronunciation','testChatter']){const el=$(k);if(!el)continue;if((['auto','pronounce','greetingsEnabled','welcomeEnabled','showRomaji','showEnglish','autoDismiss','showJapanese','testChatter'].includes(k)))el.checked=state[k];else el.value=state[k];el.onchange=()=>{state[k]=(['auto','pronounce','greetingsEnabled','welcomeEnabled','showRomaji','showEnglish','autoDismiss','showJapanese','testChatter'].includes(k))?el.checked:(['voice','difficulty','ownerName','ownerPronunciation'].includes(k))?el.value:Math.max(Number(el.min),Math.min(Number(el.max),Number.isFinite(Number(el.value))?Number(el.value):Number(el.min)));updateVoiceReadouts();applyTranslations();if(k==='autoDismiss'||k==='bubbleSeconds')scheduleHide();if(k==='testChatter'||k==='interval')lastTalk=Date.now();save()}}if(synth){loadVoices();synth.addEventListener('voiceschanged',loadVoices)}let hiddenAt=0;document.addEventListener('visibilitychange',()=>{if(document.hidden){stopModMedia();hiddenAt=Date.now();tick()}else{tick();if(!state.focus.active&&!session&&!state.quiet&&state.welcomeEnabled&&hiddenAt&&Date.now()-hiddenAt>=state.idleMinutes*60000){say(ownerLine(characterArrival(pick(friendshipPool(state.friendship,'back',returnLines),current))));lastTalk=Date.now()}hiddenAt=0}});setInterval(()=>{tick();checkReminders();if(!state.focus.active&&!document.hidden&&!session&&!state.quiet&&!document.querySelector('dialog[open]')){if(state.greetingsEnabled&&period()!==lastPeriod){lastPeriod=period();say(ownerLine(characterArrival(greeting())));lastTalk=Date.now()}else if(state.inviteInterval>0&&Date.now()-lastInvite>=state.inviteInterval*60000&&(state.fullness<50||(eligibleKana(state).some(k=>state.learning[k.char]?.due<=Date.now())||eligibleWords(state).some(w=>state.wordLearning[w.char]?.due<=Date.now()))))invite();else if(!state.testChatter&&state.interval>0&&Date.now()-lastTalk>=state.interval*60000)talk()}},30000);tick();
let lastInvite=Date.now(),lastPeriod=period(),reminderUntil=0,reminderTimer=0;
const panel=$('quiz'),actions=$('quizActions'),card=$('quizCard');
function button(label,action,parent=panel){const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=action;parent.append(b);return b}
function resetPanel(){card.hidden=false;card.classList.remove('invitation');$('studyHome').hidden=true;renderRoundProgress();card.classList.remove('discovery','completed');panel.replaceChildren();actions.replaceChildren();panel.hidden=false;$('quizPrompt').replaceChildren();$('quizPrompt').removeAttribute('lang');$('quizPrompt').classList.remove('word-english');$('quizFeedback').textContent='';$('quizFeedback').className='';$('masteryReward').hidden=true;$('endPractice').hidden=false}
function endQuiz(){session=null;renderRoundProgress();state.rewards.active=false;save();card.hidden=true;panel.replaceChildren();actions.replaceChildren();renderStudyHome();lastTalk=Date.now();say(lines.thanks,false,'',true);if(!document.querySelector('dialog[open]'))$('feed').focus()}
$('endPractice').onclick=()=>endQuiz();
// A reminder is presentation only: it never starts, reserves or blocks a quiz.
function reminderAllowed(){return !session&&!state.focus.active&&!state.quiet&&!document.hidden&&!document.querySelector('dialog[open]')}
function dismissReminder(){clearTimeout(reminderTimer);reminderTimer=0;reminderUntil=0;$('studyReminder').hidden=true;lastInvite=Date.now()}
function invite(){
 if(!reminderAllowed()||reminderUntil)return false;
 lastInvite=Date.now();reminderUntil=lastInvite+5*60000;$('studyReminder').hidden=false;reminderTimer=setTimeout(dismissReminder,5*60000);return true;
}
$('reminderStudy').onclick=()=>{if(!reminderUntil||!reminderAllowed())return;dismissReminder();startQuiz()};
$('reminderLater').onclick=()=>{if(reminderUntil)dismissReminder()};
function startQuiz(){if(session?.questions&&!session.completed)return;if(reminderUntil)dismissReminder();const questions=studyQuestions(state,buildQuiz);const wordChoices={};for(const w of questions.filter(k=>k.kind==='word'))wordChoices[w.char]=Object.fromEntries(QUIZ_TYPES.map(t=>[t,wordOptions(state,w,t)]));save();session={questions,wordChoices,index:0,correct:0,food:0,answered:false,gains:0,mastered:0,discoveries:0};if(!questions.length){endQuiz();$('studyHint').textContent=uiText('quiz.noQuestions');say(['またあとでね！','Mata atode ne!','No reviews available yet. Try again soon or expand your notebook selection.']);return}state.rewards.active=true;save();question()}
function optionButton(label,correct){const round=session,index=round.index;const b=button(label,()=>{if(session===round&&round.index===index&&!round.answered&&!round.introducing)answer(correct,b)});b.dataset.answer=correct?'yes':'no';b.classList.add('quiz-option');b.setAttribute('aria-keyshortcuts',String(panel.children.length));return b}
function question(){
 const round=session,index=round.index,k=round.questions[index],isWord=k.kind==='word';session.answered=false;resetPanel();
 session.meaningDisplay=null;
 const prompt=$('quizPrompt');prompt.replaceChildren();prompt.textContent='';prompt.removeAttribute('lang');
 const r=(isWord?state.wordLearning:state.learning)[k.char]||{level:0};
 session.introducing=false;
 if(!session.manual&&!r.introduced&&!r.right&&!r.wrong){showDiscovery(k,r);return}
 const mode=state.difficulty,audioAvailable=!!synth&&voices().length>0&&voiceLevel()>0;
 const format=session.manual?'character':chooseFormat(state,session.index,audioAvailable);
 prompt.classList.toggle('word-english',isWord&&format==='english');
 $('quizCount').textContent=uiText('quiz.questionCount',{count:session.index+1,total:session.questions.length});
 const instruction=$('quizInstruction');
 function choose(labels,correct){for(const label of labels)optionButton(label,label===correct)}
 if(format==='sound'){
   instruction.textContent=isWord?uiText('quiz.heardWord'):uiText('quiz.heardKana');
   const replay=button(uiText('quiz.playSound'),()=>speak(k.char,true),prompt);replay.className='quiz-listen';replay.setAttribute('aria-label',uiText('quiz.playAudioLabel'));
   if(isWord)choose(session.wordChoices[k.char].sound,k.char);
   else choose(kanaChoices(k).map(x=>x.char),k.char);
   // No answer text or translations before a listening answer. Stop prior dialogue.
   ++speechGeneration;hideBubble();if(unlocked)speak(k.char,true);
 }else if(format==='english'){
   instruction.textContent=isWord?uiText('quiz.chooseWord'):uiText('quiz.chooseKana');
   if(isWord){const labels=session.wordChoices[k.char].english,shown=explanationRuntime.vocabularyPrompt(k,labels);prompt.textContent=shown.text;prompt.lang=shown.lang;session.meaningDisplay=shown;choose(labels,k.char);}
   else prompt.textContent=k.sound;
   if(!isWord)choose(kanaChoices(k).map(x=>x.char),k.char);
 }else if(isWord){
   instruction.textContent=uiText('quiz.wordMeaning');prompt.textContent=k.char;
   const labels=explanationRuntime.vocabularyChoices(k,session.wordChoices[k.char].character);
   for(const entry of labels){const b=optionButton(entry.text,entry.value===k.meaning);b.lang=entry.lang}
   session.meaningDisplay=labels.find(entry=>entry.value===k.meaning)||null;
 }else{
   const reverse=mode==='hard'&&session.index%2===1&&session.manual;
   const typed=mode==='normal'||mode==='hard'||(mode==='adaptive'&&r.level>=4);
   prompt.textContent=reverse?k.sound:k.char;
   instruction.textContent=reverse?uiText('quiz.chooseKana'):uiText('quiz.kanaSound');
   if(reverse)choose(kanaChoices(k).map(x=>x.char),k.char);
   else if(typed){const form=document.createElement('form');const input=document.createElement('input');input.placeholder=uiText('quiz.typeRomaji');input.required=true;input.autocomplete='off';input.setAttribute('aria-label',uiText('quiz.romajiAnswer'));const submit=document.createElement('button');submit.textContent=uiText('quiz.answer');form.append(input,submit);form.onsubmit=e=>{e.preventDefault();if(session===round&&round.index===index&&!round.answered&&input.value.trim())answer(matches(k,input.value),input)};panel.append(form);input.focus()}
   else choose(options(k),k.sound);
 }
 if(!audioAvailable&&!session.manual&&state.quizPreset==='custom'&&state.quizTypes.length===1&&state.quizTypes[0]==='sound')instruction.textContent+=uiText('quiz.audioFallback');
 if(format==='sound')prompt.firstElementChild?.focus();else if(panel.querySelectorAll('.quiz-option').length)panel.firstElementChild?.focus();
}
function answer(ok,selected){if(!session||session.answered||session.introducing)return;session.answered=true;renderRoundProgress();const k=session.questions[session.index],record=(k.kind==='word'?state.wordLearning:state.learning)[k.char];const oldLevel=record?.level??0;if(!session.manual){if(k.kind==='word')gradeWord(state,k,ok);else grade(state,k,ok)}const newLevel=record?.level??oldLevel;if(!session.manual&&newLevel>oldLevel){session.gains=(session.gains||0)+1;if(newLevel===MASTERY_MAX)session.mastered=(session.mastered||0)+1}react(ok?'happy':'gentle');showExpression(ok?'correct':'encourage');if(ok)session.correct++;const before=state.fullness;state.fullness=clamp(before+(ok?10:3));const gainedFood=state.fullness-before;session.food+=gainedFood;if(session.index===session.questions.length-1){session.completed=true;state.rewards.active=false;if(!session.manual){session.bondGain=gainFriendship('study',session.questions.length*2);recordCompletedQuiz(state.statistics,session.questions.length,session.correct);completeDailyActivity('quiz')}rollover(state.rewards);const firstDaily=!state.rewards.quizDone;session.points=session.manual?0:award(state.rewards,session.correct);renderRewards();if(!session.manual&&firstDaily&&state.rewards.quizDone)celebrateDaily()}state.happiness=clamp(state.happiness+2);const earned=session.manual?[]:checkMilestones(false);playEffect(earned.length?'achievement':!ok?'gentle':newLevel>oldLevel?(newLevel===MASTERY_MAX?'mastered':'mastery'):'correct');render();save();showStudyReward(ok,gainedFood);showMasteryReward(k,oldLevel,newLevel,ok);for(const b of panel.querySelectorAll('button,input'))b.disabled=true;for(const b of panel.querySelectorAll('.quiz-option')){if(b.dataset.answer==='yes'){b.classList.add('correct-answer');b.textContent+=' ✓'}else if(b===selected){b.classList.add('wrong-answer');b.textContent+=' ×'}}if(selected?.tagName==='INPUT')selected.classList.add(ok?'correct-answer':'wrong-answer');const f=$('quizFeedback');f.className=ok?'good':'retry';f.textContent=(ok?uiText('quiz.correct'):uiText('quiz.incorrect'))+' · '+k.char+' = '+k.sound;if(k.kind==='word'){const display=session.meaningDisplay||explanationRuntime.vocabulary(k),gloss=document.createElement('span');gloss.textContent=display.text;gloss.lang=display.lang;f.append(' · ',gloss)}say(characterLine(ok?'correct':'encourage',ok?['すごい！','Sugoi!','Amazing!']:['だいじょうぶ！','Daijōbu!','It’s okay!']),false,k.char,true);button(uiText('quiz.replay'),()=>speak(k.char,true),actions);const answeredSession=session,answeredIndex=session.index;button(session.index+1===session.questions.length?uiText('common.finish'):uiText('common.next'),()=>{if(session!==answeredSession||session.index!==answeredIndex||!session.answered)return;session.index++;if(session.index===session.questions.length){resetPanel();showCompletion();say(ownerLine(pick(friendshipPool(state.friendship,'study',[['ごちそうさま！','Gochisōsama!','Thank you for the meal!']]),current)));if(!session.manual)button(uiText('quiz.studyAgain'),()=>{if(session===answeredSession&&session.completed)startQuiz()},actions);button(uiText('quiz.done'),()=>{if(session===answeredSession)endQuiz()},actions)}else question()},actions);actions.children[actions.children.length-1]?.focus()}
const grammarNotebook=mountGrammar(()=>state.grammarProgress,next=>{if(replacingSave)return false;const candidate={...state,grammarProgress:next};if(!saveStore.write(candidate))return false;state.grammarProgress=next;return true},text=>speak(text,true),personalAudioAvailable,uiText,explanationRuntime);
const kanjiNotebook=mountKanji(()=>state.kanjiProgress,next=>{if(replacingSave)return false;const candidate={...state,kanjiProgress:next};if(!saveStore.write(candidate))return false;state.kanjiProgress=next;return true},text=>speak(text,true),personalAudioAvailable,uiText,explanationRuntime);
const personalNotebook=mountPersonalWords(()=>state.personalWords,commitPersonalWords,text=>speak(text,true),personalAudioAvailable,uiText);
mountNotebook(()=>state,text=>speak(text,true),k=>{if(session){$('notice').textContent=uiText('quiz.finishCurrent');return false}session={questions:[k],index:0,correct:0,food:0,answered:false,manual:true};state.rewards.active=false;save();question();return true},save,personalNotebook,kanjiNotebook,grammarNotebook,uiText,explanationRuntime,changes=>{if(replacingSave||!saveStore.write({...state,...changes}))return false;Object.assign(state,changes);renderStudyHome();return true});
function downloadSaveText(text,name){const url=URL.createObjectURL(new Blob([text],{type:'application/json'}));const link=document.createElement('a');link.href=url;link.download=name;link.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
function saveDetail(detail){
 switch(detail){
  case 'Automatic backup unavailable. Export a manual backup.':return uiText('save.autoBackupUnavailable');
  case 'Backup history unavailable. Export a manual backup.':return uiText('save.historyUnavailable');
  case 'Invalid save':return uiText('save.invalid');
  case 'Unsupported companion profile version; use a newer Miguru version.':return uiText('save.newerProfile');
  case 'Invalid kana record':return uiText('save.invalidKana');
  case 'Invalid word record':return uiText('save.invalidWord');
  case 'File too large':return uiText('save.fileTooLarge');
 }
 const prefix='Save replacement unavailable; current save retained. ';
 return detail.startsWith(prefix)?uiText('save.replacementUnavailable',{detail:saveDetail(detail.slice(prefix.length))}):detail;
}
function renderSaveHistory(){const list=saveStore.backups(),select=$('saveHistory'),selected=select.value;select.replaceChildren(...list.map(e=>new Option(new Date(e.at).toLocaleString(),String(e.at))));if(list.some(e=>String(e.at)===selected))select.value=selected;$('restoreSave').disabled=!list.length;$('exportHistory').disabled=!list.length;$('exportRawSave').hidden=!saveStore.blocked();$('exportSave').disabled=saveStore.blocked();$('saveHistoryStatus').textContent=saveDetail(saveStore.warning())||(saveStore.blocked()?uiText('save.corrupt'):list.length?uiText('save.history'):uiText('save.pending'));}
function selectedBackup(){return saveStore.backups().find(e=>String(e.at)===$('saveHistory').value)}
$('exportSave').onclick=()=>{if(saveStore.blocked())return;tick();downloadSaveText(saveStore.backup(state),'miguru-save.json')};
$('exportHistory').onclick=()=>{const entry=selectedBackup();if(entry)downloadSaveText(saveStore.backup(entry.state),'miguru-backup-'+entry.at+'.json');else renderSaveHistory()};
$('exportRawSave').onclick=()=>{const raw=saveStore.raw();if(raw!==null)downloadSaveText(raw,'miguru-damaged-save.json')};
$('restoreSave').onclick=()=>{const entry=selectedBackup();if(entry)importSaveData({format:'miguru',version:1,state:entry.state});else renderSaveHistory()};
$('saveRecoveryWarning').hidden=!saveStore.blocked();
function importSaveData(data){try{if(data.format!=='miguru'||data.version!==1||!data.state||typeof data.state.learning!=='object'||!data.state.learning||Array.isArray(data.state.learning))throw Error('Invalid save');const src=data.state;if(!profileVersionSupported(src.profile))throw Error('Unsupported companion profile version; use a newer Miguru version.');const next={...defaults,learning:{}};for(const k of ['fullness','happiness','affection','volume','musicVolume','last','interval','quizLength','learningPoolSize','inviteInterval','introCount','idleMinutes','rate','pitch','bubbleSeconds']){const limits={fullness:[0,100],happiness:[0,100],affection:[0,100],volume:[0,1],musicVolume:[0,1],last:[0,Date.now()],interval:[0,1440],idleMinutes:[1,120],rate:[.5,1.5],pitch:[.5,2],bubbleSeconds:[1,30],quizLength:[1,20],learningPoolSize:[1,20],inviteInterval:[0,1440],introCount:[0,kana.length]};if(Number.isFinite(src[k]))next[k]=Math.max(limits[k][0],Math.min(limits[k][1],src[k]))}for(const k of ['quizLength','learningPoolSize','inviteInterval','introCount'])next[k]=Math.floor(next[k]);for(const k of ['auto','pronounce','quiet','voiceMuted','musicEnabled','greetingsEnabled','welcomeEnabled','showRomaji','showEnglish','autoDismiss','showJapanese','testChatter'])if(typeof src[k]==='boolean')next[k]=src[k];for(const k of ['voice','introDay'])if(typeof src[k]==='string')next[k]=src[k].slice(0,300);next.ownerName=typeof src.ownerName==='string'?src.ownerName.slice(0,60):'';next.ownerPronunciation=typeof src.ownerPronunciation==='string'?src.ownerPronunciation.slice(0,80):'';next.rewards=prepareRewards(src.rewards);if(state.rewards.testCredit)next.rewards.testCredit=true;next.rewards.pending=null;next.rewards.active=false;next.voiceV05=true;next.studyFocus=normalizeStudyFocus(src.studyFocus);next.poolMode=src.poolMode==='custom'?'custom':'auto';next.activeKana=Array.isArray(src.activeKana)?[...new Set(src.activeKana.filter(ch=>kana.some(k=>k.char===ch)))]:[];if(next.poolMode==='custom'&&!next.activeKana.length)next.poolMode='auto';if(['easy','normal','hard','adaptive'].includes(src.difficulty))next.difficulty=src.difficulty;for(const k of kana){const r=src.learning[k.char];if(!r)continue;if(!Number.isInteger(r.level)||r.level<0||r.level>(src.learningSchema===LEARNING_SCHEMA?MASTERY_MAX:6)||!Number.isFinite(r.due)||r.due<0||r.due>8640000000000000||!Number.isSafeInteger(r.right)||r.right<0||!Number.isSafeInteger(r.wrong)||r.wrong<0)throw Error('Invalid kana record');next.learning[k.char]={level:r.level,due:r.due,right:r.right,wrong:r.wrong,lastWrong:r.lastWrong===true,introduced:r.introduced===true,history:Array.isArray(r.history)?r.history.filter(x=>x&&typeof x.ok==='boolean'&&Number.isFinite(x.at)&&x.at>=0&&x.at<=Date.now()).slice(-200).map(x=>({at:x.at,ok:x.ok})):[]}}next.learningSchema=src.learningSchema===LEARNING_SCHEMA?LEARNING_SCHEMA:1;migrateLearning(next);for(const k of ['quizPreset','quizTypes','progressionPreset','shortWordsEnabled','wordRows','wordShare','excludedWords'])if(Object.prototype.hasOwnProperty.call(src,k))next[k]=src[k];normalizeStudyPreferences(next);next.wordLearning={};for(const w of shortWords){const r=src.wordLearning?.[w.char];if(!r)continue;if(!Number.isInteger(r.level)||r.level<0||r.level>MASTERY_MAX||!Number.isFinite(r.due)||r.due<0||r.due>8640000000000000||!Number.isSafeInteger(r.right)||r.right<0||!Number.isSafeInteger(r.wrong)||r.wrong<0)throw Error('Invalid word record');next.wordLearning[w.char]={level:r.level,due:r.due,right:r.right,wrong:r.wrong,lastWrong:r.lastWrong===true,introduced:r.introduced===true,history:Array.isArray(r.history)?r.history.filter(x=>x&&typeof x.ok==='boolean'&&Number.isFinite(x.at)&&x.at>=0&&x.at<=Date.now()).slice(-200).map(x=>({at:x.at,ok:x.ok})):[]}}if(src.personalWords!==undefined)next.personalWords=normalizePersonalWords(src.personalWords);if(src.kanjiProgress!==undefined)next.kanjiProgress=normalizeKanjiProgress(src.kanjiProgress);if(src.grammarProgress!==undefined)next.grammarProgress=normalizeGrammarProgress(src.grammarProgress);next.friendship=normalizeFriendship(src.friendship,next);next.statistics=normalizeStatistics(src.statistics,next);next.dailyActivities=normalizeDailyActivities(src.dailyActivities);next.milestones=normalizeMilestones(src.milestones,next);next.appearance=normalizeVisualForm(src.appearance);next.cosmetics=normalizeCosmetics(src.cosmetics);next.effectsEnabled=src.effectsEnabled;next.effectsVolume=src.effectsVolume;normalizeEffects(next);next.focus=normalizeFocus(src.focus);next.focus.active=null;next.profile=normalizeProfile(src.profile,src);next.themePreferences=normalizeThemePrefs(state.themePreferences);next.expressiveBehavior=src.expressiveBehavior!==false;next.reactionVoiceMode=src.reactionVoiceMode;next.reactionClips=src.reactionClips;normalizeBehavior(next);if(!confirm(uiText('save.confirm')))return;if(!saveStore.replace(next))throw Error('Save replacement unavailable; current save retained. '+saveStore.warning());replacingSave=true;location.reload()}catch(e){$('notice').textContent=uiText('save.importFailed',{detail:saveDetail(e.message)});$('saveHistoryStatus').textContent=uiText('save.importFailed',{detail:saveDetail(e.message)})}}
$('importSave').onchange=async()=>{const file=$('importSave').files[0];if(!file)return;try{if(file.size>2000000)throw Error('File too large');importSaveData(JSON.parse(await file.text()))}catch(e){$('saveHistoryStatus').textContent=uiText('save.importFailed',{detail:saveDetail(e.message)});$('notice').textContent=uiText('save.importFailed',{detail:saveDetail(e.message)})}finally{$('importSave').value=''}};

function applyTranslations(){$('jp').hidden=!state.showJapanese;$('romaji').hidden=!state.showRomaji;$('english').hidden=!state.showEnglish;$('dismiss').hidden=state.autoDismiss;}
function react(mood){const pet=$('pet');pet.dataset.mood=mood;if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;modMotion?.cancel?.();modMotion=null;const custom=state.expressiveBehavior?selectedMedia(modRecord.library,state.profile,'animation')?.motions[mood]:null;if(custom){modMotion=pet.animate?.(custom.frames.map(([x,y])=>({scale:x+' '+y})),{duration:custom.duration});return}const motion=state.expressiveBehavior?personalityMotion(state.profile,availableModPersonalities()):{bounce:1,pace:1};pet.animate?.([{scale:'1'},{scale:mood==='happy'?(1+.13*motion.bounce)+' '+(1-.08*motion.bounce):'.96 1.03'},{scale:'1'}],{duration:300*motion.pace});}
function updateQuiet(){const b=$('quietToggle');b.textContent=uiText(state.quiet?'home.quietOn':'home.quietOff');b.setAttribute('aria-pressed',String(state.quiet));b.title=uiText('home.quietHelp');$('quietSetting').checked=state.quiet;}
$('quietToggle').onclick=()=>{state.quiet=!state.quiet;if(state.quiet){dismissReminder();startupGreeting=null;effectsPlayer.stop();reactionPlayer.stop();++speechGeneration;synth?.cancel();hideBubble();$('petReactions').replaceChildren();}else{lastTalk=Date.now();lastInvite=Date.now()}updateQuiet();save()};
$('dismiss').onclick=()=>{{++speechGeneration;hideBubble();synth?.cancel()}};
$('quietSetting').onchange=()=>{if($('quietSetting').checked!==state.quiet)$('quietToggle').onclick()};
updateQuiet();applyTranslations();updateVoiceReadouts();
function stopVoice(){++speechGeneration;clearTimeout(speechWatchdog);synth?.cancel();reactionPlayer.stop();scheduleHide()}
function renderVoiceControl(){$('voiceMuted').checked=state.voiceMuted;$('voiceVolumeRead').textContent=Math.round(state.volume*100)+'%';$('voiceMuteStatus').textContent=uiText(state.voiceMuted?'audio.voiceMuted':'audio.voiceIndependent')}
$('voiceMuted').onchange=()=>{state.voiceMuted=$('voiceMuted').checked;stopVoice();renderVoiceControl();save()};
$('volume').oninput=$('volume').onchange=()=>{state.volume=Math.max(0,Math.min(1,Number($('volume').value)||0));stopVoice();renderVoiceControl();save()};renderVoiceControl();

function updateVoiceReadouts(){$('rateRead').textContent=Number(state.rate).toFixed(2)+'×';$('pitchRead').textContent=Number(state.pitch).toFixed(2)}

function renderRewards(){
 const r=state.rewards;rollover(r);$('pointBalance').textContent=uiText('shop.walletPoints',{count:r.balance});$('dailyPoints').textContent=uiText('shop.dailyEarned',{count:r.earned,total:DAILY_CAP});$('dailyProgress').value=r.earned;renderAppearance();renderAchievements();if($('shopDialog').open&&(!$('shopPanel').hidden||!$('collectionPanel').hidden))renderShop();
}
function checkReminders(){
 const now=Date.now(),r=state.rewards;
 if(reminderUntil&&(now>=reminderUntil||state.quiet||state.focus.active||session))dismissReminder();
 const id=dueCommitment(r,new Date(now));if(!id)return;
 // Consume this scheduled opportunity once, including when quiet, busy or hidden.
 // A skipped opportunity is not a debt, deadline or penalty.
 markHandled(r,id);save();if(reminderAllowed())invite();
}
function renderReminders(){const list=$('commitTimes');list.replaceChildren();for(const time of state.rewards.times){const b=document.createElement('button');b.type='button';b.textContent=time+' ×';b.title=uiText('commitment.remove',{time});b.onclick=()=>{state.rewards.times=state.rewards.times.filter(t=>t!==time);save();renderReminders()};list.append(b)}if(!state.rewards.times.length)list.textContent=uiText('commitment.none')}
$('addCommit').onclick=()=>{const t=$('commitTime').value;if(!/^([01]\d|2[0-3]):[0-5]\d$/.test(t))return;state.rewards.times=[...new Set([...state.rewards.times,t])].sort().slice(0,24);save();renderReminders()};
function renderShop(){
 const r=state.rewards,list=$('shopItems'),owned=$('ownedItems'),worn=equippedItems(r),shopFilter=$('shopFilter').value||'all',collectionFilter=$('collectionFilter').value||'all';
 const known=r.owned.filter(id=>id!==r.pendingReveal?.id);
 $('shopBalance').textContent=uiText('shop.points',{count:r.balance});
 $('collectionCount').textContent=uiText('shop.collected',{count:known.length,total:ITEMS.length});
 $('collectionProgress').max=ITEMS.length;$('collectionProgress').value=known.length;
 $('collectionEquippedName').textContent=worn.length?uiText('shop.equipped',{count:worn.length,total:EQUIPMENT_SLOTS.length}):uiText('shop.noAccessory');
 const free=freeChestStatus(r,state.dailyActivities);const signature=JSON.stringify([r.balance,r.owned,r.equipment,r.pendingReveal,shopFilter,collectionFilter,free]);
 if(list.dataset.signature===signature)return;list.dataset.signature=signature;
 list.replaceChildren();owned.replaceChildren();$('equipmentSlots').replaceChildren();
 for(const slot of EQUIPMENT_SLOTS){
   const item=worn.find(i=>i.slot===slot),box=document.createElement('div');box.className='equipment-slot';
   const label=document.createElement('small');label.textContent=uiText('shop.'+slot);
   const value=document.createElement('strong');value.textContent=item?item.icon+' '+item.name:uiText('shop.empty');
   const button=document.createElement('button');button.type='button';button.textContent=uiText('shop.remove');button.hidden=!item;button.disabled=!!r.pendingReveal;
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
   if(item.rarity){const meta=document.createElement('small');meta.className='treasure-meta';meta.textContent=uiText('shop.rarity.'+item.rarity)+' · '+uiText('shop.slot.'+item.slot);tile.append(meta)}
   parent.append(tile);return tile;
 }
 for(const item of ITEMS.filter(i=>shopFilter==='all'||i.slot===shopFilter)){
   const has=known.includes(item.id);
   tile(list,item,has?uiText('shop.collectedItem'):uiText('shop.points',{count:item.price}),()=>purchaseShopItem(item.id),r.owned.includes(item.id)||r.balance<item.price||!!r.pendingReveal,has?'collected':'');
 }
 const complete=r.owned.length===ITEMS.length;
 const chest=tile(list,{name:uiText('shop.mysteryChest'),icon:'🎁'},complete?uiText('shop.collectionComplete'):uiText(free.welcome?'shop.freeWelcome':free.daily?'shop.freeDaily':free.claimed?'shop.freeClaimed':'shop.freeProgress',{count:Math.min(3,free.count)}),()=>purchaseShopItem('chest'),!free.available,'chest-tile');
 const note=document.createElement('small');note.className='chest-note';
 note.textContent=complete?uiText('shop.allTreasures'):uiText('shop.odds',{odds:chestOdds(r).map(t=>uiText('shop.oddsTier',{rarity:uiText('shop.oddsRarity.'+t.rarity),percent:Math.round(t.probability*1000)/10})).join(' · ')});chest.append(note);
 for(const item of ITEMS.filter(i=>collectionFilter==='all'||(collectionFilter==='owned'?known.includes(i.id):i.slot===collectionFilter))){
   const has=known.includes(item.id),on=r.equipment?.[item.slot]===item.id;
   tile(owned,item,!has?uiText('shop.locked'):on?uiText('shop.remove'):uiText('shop.equip'),()=>{if(equipItem(r,item.id,true)){save();renderRewards()}},!has||!!r.pendingReveal,(!has?'locked':on?'equipped':'collected'));
 }
 if(!owned.children.length){const note=document.createElement('p');note.textContent=uiText('shop.noItems');owned.append(note)}
}
$('shopFilter').onchange=renderShop;$('collectionFilter').onchange=renderShop;
function shopErrorText(error){
 switch(error){
  case 'Free chest unavailable':return uiText('shop.freeProgress',{count:Math.min(3,freeChestStatus(state.rewards,state.dailyActivities).count)});
  case 'Unknown item':return uiText('shop.unknownItem');
  case 'Not enough points':return uiText('shop.notEnough');
  case 'You already own every item':return uiText('shop.alreadyOwnAll');
  case 'Already owned':return uiText('shop.alreadyOwned');
  case 'Finish viewing your new item first':return uiText('shop.finishReveal');
  default:return error;
 }
}
function purchaseShopItem(id){
 if(state.rewards.pendingReveal)return;
 const next=normalizeRewards(state.rewards);const result=id==='chest'?claimFreeChest(next,state.dailyActivities):purchaseReward(next,id);
 if(result.error){$('shopNotice').textContent=shopErrorText(result.error);return}
 // Commit the claim and pending reveal together before animation starts.
 if(!saveStore.write({...state,rewards:next})){$('shopNotice').textContent=uiText('save.unavailable');return}state.rewards=next;$('shopNotice').textContent='';renderRewards();showShopReveal(false,true);
}
function openShop(){
 if(!$('shopDialog').open)$('shopDialog').showModal();
 if(state.rewards.pendingReveal)showShopReveal(false);else shopView(false);
}
$('shopOpen').onclick=openShop;$('shopClose').onclick=()=>{$('shopDialog').close();stopRevealFeedback()};$('shopDialog').onclose=()=>{if(!$('shopDialog').open)stopRevealFeedback()};
renderReminders();renderRewards();checkReminders();


let lastPetLine=null,petReactionIndex=0;
function petReaction(){
 const pool=friendshipPool(state.friendship,'pet',petLines);const recorded=pool.filter(l=>state.reactionClips[l[0]]);const base=pick(recorded.length&&window.Audio?recorded:pool,lastPetLine);const line=recorded.length&&window.Audio?base:characterLine('pet',base,lastPetLine?.[0]);lastPetLine=line;
 const layer=$('petReactions'),b=document.createElement('div');b.className='pet-reaction';b.setAttribute('role','status');
 const index=petReactionIndex++;const slot=index%6;
 b.style.setProperty('--rx',([27,73,43,62,18,82][slot])+'%');b.style.setProperty('--ry',([38,70,8,102,100,5][slot])+'px');
 for(const [i,enabled] of [state.showJapanese,state.showRomaji,state.showEnglish].entries()){if(!enabled)continue;const t=document.createElement(i===0?'strong':'span');if(i===2){const display=explanationRuntime.dialogue(line);t.textContent=display.text;t.lang=display.lang}else{t.textContent=line[i];if(i===0)t.lang='ja'}b.append(t)}
 if(!state.autoDismiss){const close=document.createElement('button');close.type='button';close.className='pet-reaction-close';close.textContent='×';close.setAttribute('aria-label',uiText('friend.dismissReaction'));close.onclick=()=>b.remove();b.append(close)}
 if(state.showJapanese||state.showRomaji||state.showEnglish){while(layer.children.length>=12)layer.firstElementChild.remove();layer.append(b);if(state.autoDismiss)setTimeout(()=>{b.classList.add('fading');setTimeout(()=>b.remove(),180)},state.bubbleSeconds*1000)}
 // Keep each click's utterance, but never wait for speech to display the text.
 if(state.auto&&unlocked&&voiceLevel()>0){const fallback=()=>{if(state.auto&&voiceLevel()>0)speak(line[0],true,null,null,state.reactionVoiceMode==='queue')};if(!reactionPlayer.play(line[0],{...mediaVoiceClips(modRecord.library,state.profile),...state.reactionClips},voiceLevel(),state.rate,fallback))fallback()}
}

/* Development tools and achievements: initialise after the core app is ready.
   Do not change the normal chatter/care scheduler or award limits. */
function renderAchievements(){
 const circle=$('dailyAchievement');if(!circle)return;
 const done=state.rewards.quizDone===true;
 circle.classList.toggle('done',done);
 circle.setAttribute('aria-label',uiText(done?'shop.dailyCompletedAria':'shop.dailyIncompleteAria'));
 $('dailyTick').textContent=done?'✓':'';
 $('achievementMark').classList.toggle('done',done);
 $('achievementMark').textContent=done?'✓':'';
 $('achievementCount').textContent=uiText('shop.dailyCount',{count:done?1:0});
 $('achievementDescription').textContent=uiText(done?'shop.completedToday':'shop.completeQuiz');if($('shopDialog').open&&!$('achievementPanel').hidden)renderMilestones();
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
 // Direct UI choices are aliases of the existing saved quiz preference schema.
 let customEditor=state.quizPreset==='custom'&&state.quizTypes.length!==1;
 function renderSettings(){
   const custom=state.quizPreset==='custom',progressCustom=state.progressionPreset==='custom';
   $('quizPreset').value=custom?(customEditor||state.quizTypes.length!==1?'custom':state.quizTypes[0]):'classic';$('progressionPreset').value=state.progressionPreset;
   $('quizTypeChoices').hidden=!custom||!customEditor;$('progressionChoices').hidden=!progressCustom;
   for(const [id,type] of fields){$(id).checked=custom?state.quizTypes.includes(type):true;$(id).disabled=!custom}
   $('shortWordsEnabled').checked=progressCustom?state.shortWordsEnabled:true;$('shortWordsEnabled').disabled=!progressCustom;
   $('wordRows').value=progressCustom?state.wordRows:5;$('wordShare').value=progressCustom?state.wordShare:20;
   $('wordRows').disabled=!progressCustom||!state.shortWordsEnabled;$('wordShare').disabled=!progressCustom||!state.shortWordsEnabled;
   $('quizTypeHelp').textContent=uiText(!custom?'settings.classicQuizHelp':customEditor?'settings.customQuizHelp':{character:'settings.quizReadHelp',sound:'settings.quizListenHelp',english:'settings.quizRecallHelp'}[state.quizTypes[0]]||'settings.customQuizHelp');
   const enabled=!progressCustom||state.shortWordsEnabled,rows=progressCustom?state.wordRows:5,share=progressCustom?state.wordShare:20;
   $('wordProgressHelp').textContent=enabled?uiText(rows===1?'settings.wordRowOne':'settings.wordRows',{rows,share}):uiText('settings.wordsDisabled');
 }
 function update(){normalizeStudyPreferences(state);renderSettings();save()}
 $('quizPreset').onchange=()=>{const choice=$('quizPreset').value;customEditor=choice==='custom';state.quizPreset=choice==='classic'?'classic':'custom';if(QUIZ_TYPES.includes(choice))state.quizTypes=[choice];update()};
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
 $('quizCount').textContent=uiText(k.kind==='word'?'quiz.newWord':'quiz.newCharacter',{count:session.index+1,total:session.questions.length});
 $('quizInstruction').textContent=uiText('quiz.learnTogether');
 $('quizPrompt').textContent=k.char;
 const info=document.createElement('div');info.className='discovery-info';
 const sound=document.createElement('strong');sound.textContent=k.sound;
 const meaning=document.createElement('span');if(k.kind==='word'){const shown=explanationRuntime.vocabulary(k);meaning.textContent=shown.text;meaning.lang=shown.lang}else meaning.textContent=uiText('quiz.rememberSound');
 info.append(sound,meaning);panel.append(info);
 $('quizFeedback').textContent=uiText('quiz.previewNote');
 button(uiText('common.listen'),()=>speak(k.char,true),actions);
 button(uiText('quiz.ready'),()=>{
   if(session!==activeSession||session.index!==activeIndex||!session.introducing)return;
   record.introduced=true;session.discoveries=(session.discoveries||0)+1;session.introducing=false;checkMilestones();save();question();
 },actions);actions.children[actions.children.length-1]?.focus();
 // A discovery uses the quiz card, not the pet's changing dialogue bubble.
 ++speechGeneration;hideBubble();if(state.auto&&unlocked)speak(k.char,true);
}
let studyRewardTimer=0;
function showStudyReward(correct,food){
 const reward=$('studyReward');if(!reward)return;
 clearTimeout(studyRewardTimer);
 $('studyRewardText').textContent=food>0?uiText('quiz.fullness',{count:Math.round(food*10)/10}):correct?uiText('quiz.happyNamed',{name:companionName()}):uiText('quiz.goodEffort');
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
 $('masteryRewardLabel').textContent=newLevel===MASTERY_MAX&&newLevel>oldLevel?uiText('quiz.mastered'):newLevel>oldLevel?uiText('quiz.masteryGain',{count:(newLevel-oldLevel)*10}):correct?(newLevel===MASTERY_MAX?uiText('quiz.maintained'):uiText('quiz.reinforced')):uiText('quiz.keepPractising');
 $('masteryRewardValue').textContent=newLevel*10+'%';
 $('masteryRewardBar').value=newLevel*10;
 if(newLevel>oldLevel&&!matchMedia('(prefers-reduced-motion: reduce)').matches)row.animate?.([{opacity:.4,transform:'translateY(3px)'},{opacity:1,transform:'translateY(0)'}],{duration:240});
}
function showCompletion(){
 playEffect('complete');card.classList.add('completed');
 $('quizCount').textContent=uiText('quiz.complete');
 $('quizInstruction').textContent=uiText('quiz.score',{correct:session.correct,total:session.questions.length});
 $('quizPrompt').textContent='おつかれさま！';$('quizPrompt').classList.add('word-english');
 const box=document.createElement('div');box.className='completion-rewards';
 const title=document.createElement('strong');title.textContent=uiText('quiz.niceStudy');
 const summary=document.createElement('span');summary.textContent=uiText('quiz.masteryGains',{count:session.gains||0})+((session.mastered||0)?uiText('quiz.masteredCount',{count:session.mastered}):'');
 const discoveries=document.createElement('small');discoveries.textContent=session.discoveries?uiText('quiz.discoveries',{count:session.discoveries}):uiText('quiz.reviewNote');
 box.append(title,summary,discoveries);if(session.points){const points=document.createElement('small');points.className='completion-points';points.textContent=uiText('quiz.shopPoints',{count:session.points});box.append(points)}if(session.bondGain){const bond=document.createElement('small');bond.className='friend-gain';bond.textContent=uiText('quiz.friendXp',{count:session.bondGain});box.append(bond)}panel.append(box);
 $('quizFeedback').textContent=session.food>0?uiText('quiz.fullnessNamed',{count:Math.round(session.food*10)/10,name:companionName()}):uiText('quiz.fullNamed',{name:companionName()});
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
 $('revealChest').setAttribute('aria-label',uiText(sealed?'shop.openChest':'shop.mysteryChest'));
 $('revealItemIcon').hidden=true;$('revealDetails').hidden=true;$('revealSkip').hidden=!motion;
 $('chestPrompt').hidden=!sealed;$('chestPrompt').textContent=uiText('shop.tapChest');$('chestOpen').hidden=!sealed;
 $('revealName').textContent='';$('revealRarity').textContent='';$('revealStage').dataset.rarity='';$('revealItemIcon').textContent='';
 $('revealHeading').textContent=uiText(sealed?'shop.treasureAwaits':chest?'shop.littleTreasure':'shop.newItem');
 $('revealStatus').textContent=sealed?uiText('shop.chestAcquired'):motion?uiText('shop.openingChest'):'';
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
 if(!saveStore.write({...state,rewards:next})){$('revealStatus').textContent=uiText('shop.chestSaveFailed');$('chestPrompt').textContent=uiText('shop.chestRetry');return}
 state.rewards=next;disarmChest();showShopReveal(true);
}
function revealShopItem(sound=false){
 const p=state.rewards.pendingReveal,item=ITEMS.find(i=>i.id===p?.id);if(!item||!p.opened||revealVisible||!$('shopDialog').open)return;
 if(sound)playEffect('reveal');clearTimeout(revealTimer);++revealGeneration;revealVisible=true;
 $('revealStage').classList.remove('opening','sealed');$('revealStage').classList.add('revealed');
 $('revealName').textContent=item.name;$('revealItemIcon').textContent=item.icon;$('revealStage').dataset.rarity=item.rarity;$('revealRarity').textContent=uiText('shop.rarity.'+item.rarity)+' · '+uiText('shop.slot.'+item.slot);$('revealRarity').dataset.rarity=item.rarity;
 $('revealItemIcon').hidden=false;$('revealDetails').hidden=false;$('revealSkip').hidden=true;
 $('chestPrompt').hidden=true;$('chestOpen').hidden=true;
 $('revealHeading').textContent=uiText('shop.newItem');$('revealStatus').textContent=uiText('shop.itemAdded',{name:item.name});
}
function dismissShopReveal(equip){
 if(!state.rewards.pendingReveal||!revealVisible||!state.rewards.pendingReveal.opened)return;
 clearTimeout(revealTimer);++revealGeneration;revealVisible=false;finishReveal(state.rewards,equip);const earned=checkMilestones();save();
 renderRewards();shopView('collection');$('collectionMilestone').hidden=!earned.length;$('collectionMilestone').textContent=earned.length?uiText('shop.achievementUnlocked',{names:earned.map(m=>m.name).join(' · ')}):'';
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
   const toast=$('friendToast');clearTimeout(friendToastTimer);toast.textContent=uiText('friend.levelToast',{level:result.after,name:uiText('friend.tier.'+(result.after-1)+'.name')});toast.hidden=false;
   friendToastTimer=setTimeout(()=>{toast.hidden=true},4500);
 }
 return result.gain;
}
function renderFriendship(){
 const f=state.friendship,lv=friendshipLevel(f),currentTier=FRIEND_LEVELS[lv-1],next=FRIEND_LEVELS[lv];
 $('friendMiniLevel').textContent=uiText('friend.shortLevel',{level:lv});
 $('friendOpen').setAttribute('aria-label',uiText('friend.levelAction',{level:lv}));
 if(!$('friendDialog').open)return;
 $('friendLevel').textContent=uiText('friend.level',{level:lv});$('friendTitle').textContent=uiText('friend.tier.'+(lv-1)+'.name');
 $('friendProgress').value=next?Math.floor((f.xp-currentTier.xp)/(next.xp-currentTier.xp)*100):100;
 $('friendNext').textContent=next?uiText('friend.next',{count:f.xp-currentTier.xp,total:next.xp-currentTier.xp,name:uiText('friend.tier.'+lv+'.name')}):uiText('friend.allReached');
 const container=$('friendMilestones');const signature=String(lv);if(container.dataset.level===signature)return;
 container.dataset.level=signature;container.replaceChildren();
 FRIEND_LEVELS.forEach((tier,i)=>{
   const row=document.createElement('div');row.className='friend-milestone '+(i+1<lv?'reached':i+1===lv?'current':'locked');
   const mark=document.createElement('span');mark.className='friend-mark';mark.textContent=i+1<=lv?'♡':'○';
   const info=document.createElement('div');const name=document.createElement('strong');name.textContent=uiText('friend.tierLabel',{level:i+1,name:uiText('friend.tier.'+i+'.name')});
   const detail=document.createElement('small');detail.textContent=uiText('friend.tier.'+i+'.unlock');info.append(name,detail);row.append(mark,info);container.append(row);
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
 $('petMood').textContent=!state.expressiveBehavior?uiText('home.petHint',{name:companionName()}):({hungry:uiText('home.hungry'),gentle:uiText('home.gentle'),content:uiText('home.content'),calm:uiText('home.petHint',{name:companionName()})})[mood];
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
   $('clipStatus').textContent=has?uiText('audio.recordingReady'):uiText('audio.noRecording');
   $('clipRemove').disabled=!has;$('clipPreview').disabled=!has;
 }
 $('expressiveBehavior').checked=state.expressiveBehavior;$('reactionVoiceMode').value=state.reactionVoiceMode;
 $('expressiveBehavior').onchange=()=>{state.expressiveBehavior=$('expressiveBehavior').checked;if(!state.expressiveBehavior){clearTimeout(expressionTimer);$('petExpression').hidden=true}renderMood();save()};
 $('reactionVoiceMode').onchange=()=>{state.reactionVoiceMode=$('reactionVoiceMode').value==='queue'?'queue':'responsive';reactionPlayer.stop();if(synth?.pending||synth?.speaking)synth.cancel();save()};
 select.onchange=renderClip;
 $('clipFile').onchange=()=>{
   const file=$('clipFile').files?.[0],phrase=select.value;if(!file)return;
   if(file.size>100000||!/^audio\//.test(file.type)){$('clipStatus').textContent=uiText('audio.fileLimit');$('clipFile').value='';return}
   const reader=new FileReader();
   reader.onload=()=>{const valid=normalizeReactionClips({[phrase]:reader.result},clipPhrases);if(!valid[phrase]){$('clipStatus').textContent=uiText('audio.unsupported');return}state.reactionClips[phrase]=valid[phrase];reactionPlayer.preload(state.reactionClips);save();renderClip()};
   reader.onerror=()=>{$('clipStatus').textContent=uiText('audio.readFailed')};reader.readAsDataURL(file);$('clipFile').value='';
 };
 $('clipRemove').onclick=()=>{delete state.reactionClips[select.value];reactionPlayer.stop();reactionPlayer.preload(state.reactionClips);save();renderClip()};
 $('clipPreview').onclick=()=>{if(!reactionPlayer.play(select.value,state.reactionClips,voiceLevel(),state.rate,()=>{$('clipStatus').textContent=uiText('audio.playFailed')}))$('clipStatus').textContent=uiText('audio.unavailable')};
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
 if(replacingSave||session||document.querySelector('dialog[open]')||!saveStore.write({...state,studyFocus:next})){ $('studyFocusSelect').value=state.studyFocus;$('studyFocusNotice').textContent=uiText('study.focusSaveFailed');return }
 state.studyFocus=next;renderStudyHome();
}
$('studyFocusSelect').onchange=()=>setStudyFocus($('studyFocusSelect').value);
$('studyFocusAll').onclick=()=>setStudyFocus('all');
function completeDailyActivity(kind){state.dailyActivities=recordDailyActivity(state.dailyActivities,kind)}
function renderDailyActivities(){
 state.dailyActivities=normalizeDailyActivities(state.dailyActivities);
 const view=dailyActivitySnapshot(state.dailyActivities);
 $('dailyActivityProgress').max=view.goal;$('dailyActivityProgress').value=Math.min(view.count,view.goal);
 $('dailyActivityCount').textContent=uiText('goals.progress',{count:view.count,total:view.goal});
 $('dailyActivityReset').textContent=view.clockPaused?uiText('goals.clock'):uiText('goals.reset',{hours:view.hours,minutes:view.minutes});
 $('dailyActivityStatus').textContent=uiText(view.goalMet?'goals.done':'goals.encourage');
 for(const [kind,node] of [['quiz',$('dailyActivityquiz')],['talk',$('dailyActivitytalk')],['pet',$('dailyActivitypet')],['word',$('dailyActivityword')]])node.textContent=(view.completed.includes(kind)?'✓ ':'○ ')+uiText('goals.'+kind);
 $('dailyActivityTarget').value=String(view.goal);const free=freeChestStatus(state.rewards,state.dailyActivities);$('dailyChestStatus').textContent=uiText(free.welcome?'shop.freeWelcome':free.daily?'shop.freeDaily':free.claimed?'shop.freeClaimed':'shop.freeProgress',{count:Math.min(3,free.count)});$('dailyChestOpen').disabled=!free.available&&!state.rewards.pendingReveal;
}
$('dailyChestOpen').onclick=()=>{openShop();if(!state.rewards.pendingReveal)purchaseShopItem('chest')};
$('dailyActivityTarget').onchange=()=>{state.dailyActivities=normalizeDailyActivities({...state.dailyActivities,goal:Number($('dailyActivityTarget').value)});renderDailyActivities();save()};
function renderStudyHome(){
 const home=$('studyHome');if(!home)return;renderDailyActivities();
 // render() is called once during initialization after session is initialized.
 home.hidden=!!session;if(session&&reminderUntil)dismissReminder();const view=studyFocusView(state.studyFocus);$('studyFocusSelect').value=view.mode;$('studyFocusAll').hidden=view.all;$('dailyWordOpen').hidden=false;$('learningPathOpen').hidden=!view.extra;$('studyFocusNotice').textContent=uiText(view.beginner?'study.kanaNotice':view.future?'study.futureNotice':view.all?'study.allNotice':'study.advancedNotice'); $('studyFocusQuizNote').hidden=view.all;
 const snapshot=studyHomeSnapshot(state),done=state.rewards.quizDone;
 $('studyTitle').textContent=uiText(done?'study.continue':'study.title');
 $('studyLength').textContent=uiText('study.questions',{count:state.quizLength});
 $('studyDaily').textContent=uiText(done?'study.done':'study.available');
 $('studyHint').textContent=snapshot.due?uiText(snapshot.due===1?'study.reviewOne':'study.reviewMany',{count:snapshot.due}):!snapshot.eligible?uiText('study.choose'):snapshot.allKnown?(snapshot.next>Date.now()?uiText('study.masteredNext',{minutes:Math.max(1,Math.ceil((snapshot.next-Date.now())/60000))}):uiText('study.masteredReady')):uiText('study.familiar');
}
function renderRoundProgress(){
 const progress=$('roundProgress'),count=session?.questions?.length||0;
 progress.hidden=!count;progress.max=count||1;progress.value=count?Math.min(count,session.index+(session.answered?1:0)):0;
 const label=count?uiText('study.roundProgress',{count:progress.value,total:count}):uiText('home.questionsAnswered');progress.setAttribute('aria-label',label);$('roundProgressText').hidden=!count;$('roundProgressText').textContent=count?label:'';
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
 $('weeklyDates').textContent=uiText('stats.weekDates',{from:w.from,to:w.to});
 $('weeklyQuizzes').textContent=(w.estimated?'≥ ':'')+w.quizzes;
 $('weeklyAccuracy').textContent=w.accuracy===null?uiText('stats.notYet'):w.accuracy+'%';
 const calendar=$('weeklyCalendar');calendar.replaceChildren();
 for(const d of w.rows){
  const cell=document.createElement('div');cell.className='journey-day'+(d.quizzes?' studied':'');
  const label=document.createElement('small');label.textContent=d.key.slice(8);
  const mark=document.createElement('span');mark.textContent=d.quizzes?'✓':d.known?'·':'?';
  const note=uiText(d.quizzes?(d.estimated?'stats.estimatedOn':'stats.completedOn'):d.known?'stats.noQuizOn':'stats.unknownOn',{date:d.key,count:d.quizzes});
  cell.append(label,mark);cell.setAttribute('aria-label',note);cell.title=note;calendar.append(cell);
 }
 $('weeklyMessage').textContent=w.days===0?uiText('stats.weekNone'):w.days===1?uiText('stats.weekOne'):uiText('stats.weekMany',{count:w.days});
 $('weeklyNote').textContent=uiText(w.partial?'stats.weekPartialNote':'stats.weekNote');
}

function renderStatistics(){
 const streak=studyStreaks(state.statistics).current;$('statsHomeStreak').textContent=uiText(streak===1?'stats.homeOne':'stats.homeMany',{count:streak});
 if(!$('statisticsDialog').open)return;
 const st=statisticsSnapshot(state);renderWeeklyRecap();
 $('journeyStreak').textContent=uiText(st.current===1?'profile.ageOne':'profile.ageMany',{count:st.current});
 $('journeyBest').textContent=uiText(st.best===1?'stats.bestOne':'stats.bestMany',{count:st.best});
 $('journeyQuizzes').textContent=(st.estimated?'≥ ':'')+st.quizzes;
 $('journeyPerfect').textContent=st.perfect;
 const calendar=$('journeyCalendar');calendar.replaceChildren();
 for(const day of st.recent){
   const cell=document.createElement('div');cell.className='journey-day'+(day.quizzes?' studied':'');
   const label=document.createElement('small');label.textContent=day.key.slice(8);
   const mark=document.createElement('span');mark.textContent=day.quizzes?'✓':'·';
   cell.append(label,mark);cell.setAttribute('aria-label',uiText(day.quizzes?(day.estimated?'stats.estimatedOn':'stats.completedOn'):'stats.noQuizOn',{date:day.key,count:day.quizzes}));cell.title=uiText(day.estimated?'stats.estimatedRecordedOn':'stats.recordedOn',{date:day.key,count:day.quizzes});calendar.append(cell);
 }
 $('journeyCalendarNote').textContent=uiText('stats.calendarNote');
 const mastery=$('journeyMastery');mastery.replaceChildren();
 for(const [name,m] of [[uiText('notebook.hiragana'),st.hiragana],[uiText('notebook.katakana'),st.katakana],[uiText('notebook.vocabulary'),st.words]]){
   const row=document.createElement('div');row.className='journey-mastery';
   const label=document.createElement('div');label.className='journey-mastery-label';const title=document.createElement('strong');title.textContent=name;const count=document.createElement('small');count.textContent=uiText('stats.masteredCount',{count:m.mastered,total:m.total});label.append(title,count);
   const progress=document.createElement('progress');progress.max=m.total;progress.value=m.mastered;progress.setAttribute('aria-label',uiText('stats.masteryLabel',{name}));
   const intro=document.createElement('small');intro.textContent=uiText('stats.introducedCount',{count:m.introduced});row.append(label,progress,intro);mastery.append(row);
 }
 $('journeyFriend').textContent=uiText('stats.friendLevel',{level:friendshipLevel(state.friendship)});
 $('journeyCollection').textContent=uiText('stats.treasures',{count:st.collected,total:st.collectionTotal});
 $('journeyHistoryNote').textContent=uiText(st.estimated?'stats.historyEstimatedNote':'stats.historyNote',{date:state.statistics.started});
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
function applyCompanionFilters(raw,previewOnly=false){
 const v=normalizeVisualFilters(raw);
 const ids=previewOnly?['profileArt']:['petArt','collectionArt','friendArt','appearanceArt','profileArt'];
 for(const id of ids){const art=$(id);art.style.setProperty('--companion-gray',v.monochrome+'%');art.style.setProperty('--companion-sepia',v.sepia+'%');art.style.setProperty('--companion-contrast',v.contrast+'%')}
}
function readFilterDraft(){return normalizeVisualFilters({monochrome:Number($('profileMonochrome').value),sepia:Number($('profileSepia').value),contrast:Number($('profileContrast').value)})}
function renderFilterDraft(){const v=readFilterDraft();$('profileMonochromeRead').textContent=v.monochrome+'%';$('profileSepiaRead').textContent=v.sepia+'%';$('profileContrastRead').textContent=v.contrast+'%';applyCompanionFilters(v,true)}
function loadFilterDraft(){const v=normalizeVisualFilters(state.profile?.visualFilters);$('profileMonochrome').value=v.monochrome;$('profileSepia').value=v.sepia;$('profileContrast').value=v.contrast;renderFilterDraft()}
function renderAppearance(){
 const form=availableForms().find(f=>f.id===state.appearance)||companionForm(state.appearance),items=visualEquipment(equippedItems(state.rewards),state.cosmetics,activeCosmetics(modRecord.library,'accessory'));
 for(const [artId,accessoryId] of [['petArt','equippedItem'],['collectionArt','collectionEquippedIcon'],['friendArt','friendAccessory'],['appearanceArt','appearanceAccessory'],['profileArt','profileAccessory']]){
   const art=$(artId),overlay=$(accessoryId);
   if(art.dataset.form!==form.id||(isCosmeticRef(form.id)&&art.src!==form.asset)){art.src=form.asset;art.dataset.form=form.id}art.alt=form.alt.replace('Miguru',()=>companionName());
   overlay.hidden=!items.length;const signature=JSON.stringify([form.id,modRevision,items.map(i=>i.id)]);if(overlay.dataset.signature!==signature){overlay.dataset.signature=signature;overlay.replaceChildren();for(const item of items){const icon=document.createElement('span');icon.className='form-accessory';icon.dataset.slot=item.slot;if(item.asset){const image=document.createElement('img');image.src=item.asset;image.alt='';icon.append(image);icon.classList.add('mod-accessory');icon.style.setProperty('--mod-size',item.size+'%')}else icon.textContent=item.icon;const [x,y]=form.anchors[item.slot]||accessoryAnchor(form.id,item.asset?({head:'beret',face:'glasses',neck:'scarf',charm:'star'})[item.slot]:item.id);icon.style.setProperty('--anchor-x',x+'%');icon.style.setProperty('--anchor-y',y+'%');overlay.append(icon)}}
 }
 $('pet').dataset.form=form.id;applyCompanionFilters(state.profile?.visualFilters);if($('profileDialog').open&&!$('profileForm').hidden)renderFilterDraft();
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
function playEffect(name){if(!state.effectsEnabled||document.hidden)return false;return effectsPlayer.play(name,state.effectsVolume,selectedMedia(modRecord.library,state.profile,'sound')?.cues[name])}
function stopRevealFeedback(){clearTimeout(revealTimer);disarmChest();++revealGeneration;effectsPlayer.stop()}
function initEffectsSettings(){
 $('effectsEnabled').checked=state.effectsEnabled;$('effectsVolume').value=state.effectsVolume;
 const update=()=>{$('effectsRead').textContent=Math.round(state.effectsVolume*100)+'%';$('effectsPreview').disabled=!state.effectsEnabled||!state.effectsVolume;$('effectsStatus').textContent=uiText('audio.effectsIndependent')};
 $('effectsEnabled').onchange=()=>{state.effectsEnabled=$('effectsEnabled').checked;effectsPlayer.stop();update();save()};
 $('effectsVolume').oninput=$('effectsVolume').onchange=()=>{state.effectsVolume=Number($('effectsVolume').value);normalizeEffects(state);effectsPlayer.stop();update();save()};
 $('effectsPreview').onclick=()=>{if(!playEffect('reveal'))$('effectsStatus').textContent=uiText('audio.effectsUnavailable')};
 const priorQuiet=$('quietToggle').onclick;$('quietToggle').onclick=()=>{priorQuiet();update()};
 update();
}
initEffectsSettings();

// Music is independent of Quiet Mode, effects, voice and study progress.
function renderMusicStatus(status){
 $('musicStatus').textContent=uiText('audio.music.'+status);
 $('musicStart').disabled=!state.musicEnabled||!state.musicVolume||status==='starting'||status==='playing';
}
const backgroundMusic=createBackgroundMusic(window.Audio,renderMusicStatus);
function updateMusic(start=false){
 normalizeMusic(state);$('musicEnabled').checked=state.musicEnabled;$('musicVolume').value=state.musicVolume;$('musicVolumeRead').textContent=Math.round(state.musicVolume*100)+'%';
 backgroundMusic.update({enabled:state.musicEnabled,volume:state.musicVolume,visible:!document.hidden},start);
}
$('musicEnabled').onchange=()=>{state.musicEnabled=$('musicEnabled').checked;updateMusic(state.musicEnabled);save()};
$('musicVolume').oninput=$('musicVolume').onchange=()=>{state.musicVolume=Number($('musicVolume').value);updateMusic();save()};
$('musicStart').onclick=()=>{if(state.musicEnabled&&state.musicVolume>0)updateMusic(true)};
document.addEventListener('visibilitychange',()=>updateMusic());
window.addEventListener('pagehide',()=>backgroundMusic.stop());
window.addEventListener('pageshow',()=>updateMusic());
updateMusic();

/* V0.9.8 — optional activities, intentionally isolated from graded study. */
let communityStudy=null;let studio=null,writingStrokes=[],activeStroke=null,writingPointer=null,guideVisible=true;
const studioAudioAvailable=()=>!!synth&&voices().length>0&&voiceLevel()>0&&!state.focus.active;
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
 $('studioShowAll').hidden=savedFocus.all;$('studioShowAll').textContent=studioBrowseAll?'Return to study focus':uiText('practice.showAll');$('studioShowAll').setAttribute('aria-pressed',String(studioBrowseAll));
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
 const questions=practiceRound(state,mode,state.quizLength);if(!questions.length){$('practiceMenuNote').textContent=uiText('studio.noItems');return}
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
   $('practiceInstruction').textContent=uiText('studio.trace');
   $('practicePrompt').textContent=k.sound;
   $('writingGuide').textContent=k.char;guideVisible=true;writingStrokes=[];activeStroke=null;writingPointer=null;
   updateWritingGuide();drawWriting();
   studioButton(uiText('common.listen'),()=>{if(valid())speak(k.char,true)},actions);
   studioButton(uiText('studio.doneDrawing'),()=>{if(valid()){if(!writingStrokes.length){$('practiceFeedback').textContent=uiText('studio.drawFirst');return}studioAnswer(null)}},actions);
   studioButton(uiText('studio.skip'),()=>{if(valid())studioAnswer(null,true)},actions);
 }else if(round.mode==='listening'){
   $('practiceInstruction').textContent=uiText('studio.listenKana');
   studioButton(uiText('studio.playSound'),()=>{if(valid()){if(studioAudioAvailable())speak(k.char,true);else $('practiceFeedback').textContent=uiText('studio.noAudio')}},$('practicePrompt'));
   for(const char of listeningChoices(state,k))choose(char,char===k.char);
   studioButton(uiText('studio.skip'),()=>{if(valid())studioAnswer(null,true)},actions);
 }else if(round.mode==='building'){
   $('practiceInstruction').textContent=uiText('studio.build');
   $('practicePrompt').textContent=k.meaning+' · '+k.sound;round.tiles=wordTiles(state,k);renderWordTiles();
   studioButton(uiText('studio.check'),()=>{if(valid()&&round.chosen.length===Array.from(k.char).length)studioAnswer(round.chosen.map(id=>round.tiles[id].char).join('')===k.char)},actions);
   studioButton(uiText('common.clear'),()=>{if(valid()){round.chosen=[];renderWordTiles()}},actions);renderWordTiles();
 }else{
   $('practiceInstruction').textContent=uiText('studio.matchSound');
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
 $('practiceFeedback').textContent=skipped?uiText('studio.skipped',{char:k.char,sound:k.sound}):ok===null?uiText('studio.compare',{char:k.char,sound:k.sound}):uiText(ok?'listen.correct':'listen.incorrect')+' '+k.char+' · '+k.sound+(k.meaning?' · '+k.meaning:'');
 if(round.mode==='writing'){guideVisible=true;updateWritingGuide()}
 for(const b of $('practiceOptions').querySelectorAll('button,input'))b.disabled=true;
 if(ok!==null)playEffect(ok?'correct':'gentle');
 const actions=$('practiceActions');actions.replaceChildren();studioButton(index+1===round.questions.length?uiText('common.finish'):uiText('common.next'),()=>{if(studio!==round||round.index!==index||!round.answered||round.finished)return;round.index++;if(round.index===round.questions.length)finishStudio();else studioQuestion()},actions);
}
function finishStudio(){
 const round=studio;if(!round||round.finished)return;round.finished=true;
 $('practiceWriting').hidden=true;$('practiceOptions').replaceChildren();$('practiceCount').textContent=uiText('quiz.complete');
 $('practiceInstruction').textContent='おつかれさま！';
 $('practicePrompt').textContent=round.mode==='writing'?uiText('studio.visited',{count:round.questions.length}):uiText('studio.score',{correct:round.correct,total:round.questions.length});
 $('practiceFeedback').textContent=uiText('studio.noRewards');
 $('practiceActions').replaceChildren();studioButton(uiText('studio.again'),()=>{if(studio!==round)return;const mode=round.mode;studio=null;startStudio(mode)},$('practiceActions'));studioButton(uiText('studio.otherMode'),studioMenu,$('practiceActions'));
 playEffect('complete');
}
function updateWritingGuide(){
 $('writingGuide').hidden=!guideVisible;$('writingToggle').textContent=guideVisible?uiText('practice.hideGuide'):uiText('practice.showGuide');$('writingToggle').setAttribute('aria-pressed',String(guideVisible));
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
const listeningChallenge=mountListeningChallenge(createListeningAudio(synth,window.SpeechSynthesisUtterance,()=>({allowed:!state.focus.active&&!document.hidden,volume:voiceLevel(),voice:state.voice})),studioMenu,uiText,explanationRuntime);
 const conversationPractice=mountConversation(createListeningAudio(synth,window.SpeechSynthesisUtterance,()=>({allowed:!state.focus.active&&!document.hidden,volume:voiceLevel(),voice:state.voice})),studioMenu,uiText,explanationRuntime);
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
 const f=state.focus,a=f.active,remaining=focusRemaining(f),label=a?.kind==='work'?uiText('focus.focusing'):a?.kind==='rest'?uiText('focus.resting'):a?.kind==='quiet'?uiText('focus.company'):uiText('focus.ready');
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
   focusMessage=completed.kind==='work'?'Focus complete! '+completed.minutes+' min'+(gain?' · +'+gain+' friendship XP':'')+'. Take a break when ready.':uiText('focus.breakComplete');
   resumeNormalCompanionship();save();if(!state.quiet&&!document.hidden){say(completed.kind==='work'?['おつかれさま！','Otsukaresama!','Great work! Time for a break.']:['また がんばろう！','Mata ganbarou!','Ready to focus again?']);playEffect('complete')}
 }
 renderFocus();
}
function beginFocus(kind){
 if(session){focusMessage=uiText('focus.finishQuiz');renderFocus();return false}
 if(!startFocus(state.focus,kind))return false;
 if(reminderUntil)dismissReminder();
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
 $('focusEnd').onclick=()=>{if(stopFocus(f)){focusMessage=uiText('focus.ended');resumeNormalCompanionship();save();renderFocus()}};
 focusTick();setInterval(focusTick,1000);
}
initFocus();

/* Phase 2: local identity draft, explicit save/cancel, no gameplay mutation. */
function companionName(){return profileVersionSupported(state.profile)&&typeof state.profile?.name==='string'?state.profile.name:'Miguru'}
function renderProfileAge(){
 const p=state.profile;
 if(!profileVersionSupported(p)||!p){$('profileAge').textContent=uiText('profile.unavailable');$('profileBirthday').textContent='';return}
 const age=profileAgeDisplay(p);const key=age.unit==='minute'?'profile.minute':age.unit==='hour'?'profile.hour':'profile.age';
 $('profileAge').textContent=uiText(key+(age.count===1?'One':'Many'),{count:age.count});
 $('profileBirthday').textContent=uiText(p.ageBasis==='recorded'?'profile.birthday':p.ageBasis==='estimated'?'profile.earliest':'profile.tracking',{date:p.createdDay});
}
function renderProfileIdentity(){
 const name=companionName();
 $('companionHeading').textContent='Miguru';
 $('profileNameDisplay').textContent=name;
 $('pet').setAttribute('aria-label',uiText('home.petNamed',{name}));
 $('feedLabel').textContent=uiText('study.feedNamed',{name});
 $('shopHeading').textContent=uiText('shop.title',{name});
 $('shopCaption').textContent=uiText('shop.captionNamed',{name});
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
function editProfile(){if($('profileFields').disabled)return;loadFilterDraft();$('profileAppearance').value=state.appearance;$('profileLooks').hidden=true;$('profileForm').hidden=false;$('profileInfo').hidden=true;$('profileName').focus()}
function randomiseProfile(){
 if($('profileForm').hidden||$('profileFields').disabled||replacingSave)return;
 generateProfileName();
 for(const id of ['profileGender','profilePronouns','profilePersonality','profileDialogue','soundPack','voicePack','animationPack','roomPack','profileAppearance']){
 const field=$(id),choices=Array.from(field.children).filter(o=>!o.disabled&&!o.dataset.unavailable&&!/Unavailable/.test(o.textContent)&&!['custom','core:custom'].includes(o.value));
 if(choices.length)field.value=choices[Math.floor(Math.random()*choices.length)].value;
 }
 $('profilePersonality').onchange();updateProfileCustomFields();renderPersonalityDraft();
}
function unavailableProfileOption(key,id){const option=new Option(uiText(key),id);option.dataset.unavailable='true';return option}
function personalityLabel(preset){return PERSONALITIES.includes(preset)?uiText('personality.preset.'+preset.id.slice(5)+'.name'):preset.name}
function personalityDescription(preset){return PERSONALITIES.includes(preset)?uiText('personality.preset.'+preset.id.slice(5)+'.description'):preset.description}
function traitReadout(key,count){return uiText('profile.traitValue',{count,description:uiText('personality.trait.'+key+'.description')})}
function openProfile(){
 if($('profileDialog').open)return;
 const p=state.profile,supported=profileVersionSupported(p)&&!!p;
 $('profileFields').disabled=!supported;$('profileSave').disabled=!supported;
 $('profileNotice').textContent=supported?'':uiText('profile.newerPreserved');
 $('profileForm').hidden=true;$('profileLooks').hidden=false;$('profileAppearancePanel').open=false;$('profileInfo').hidden=false;$('profileEdit').disabled=!supported;
 $('profileAppearance').replaceChildren();for(const form of availableForms())$('profileAppearance').append(new Option(form.name,form.id));if(!availableForms().some(f=>f.id===state.appearance))$('profileAppearance').append(unavailableProfileOption('profile.unavailablePreserved',state.appearance));$('profileAppearance').value=state.appearance;
 resetNameSuggestion();$('profileName').value=supported?p.name:'';
 $('profileGender').value=supported?p.gender:'unspecified';
 $('profilePronouns').value=supported?p.pronouns:'it/its';
 $('profileGenderCustom').value=supported?p.customGender:'';
 $('profilePronounsCustom').value=supported?p.customPronouns:'';
 updateProfileCustomFields();renderProfileIdentity();
 const traits=$('profileTraits');traits.replaceChildren();$('personalityFields').disabled=!supported;const select=$('profilePersonality');select.replaceChildren();for(const preset of [...PERSONALITIES,...availableModPersonalities()])select.append(new Option(personalityLabel(preset)+(preset.packName?' · '+preset.packName:''),preset.id));if(supported&&!selectedPersonality(p.personality))select.append(unavailableProfileOption('profile.unavailablePersonality',p.personality));select.value=supported?p.personality:'core:classic';
 const dialogue=$('profileDialogue');dialogue.replaceChildren();dialogue.append(new Option(uiText('profile.defaultDialogue'),'core:default'));const dialogueChoices=activeBehaviorPacks(modRecord.library,'dialogue');for(const pack of dialogueChoices)dialogue.append(new Option(pack.name+' · '+pack.packName,pack.id));const savedDialogue=supported?p.dialoguePack||'core:default':'core:default';if(savedDialogue!=='core:default'&&!dialogueChoices.some(d=>d.id===savedDialogue))dialogue.append(unavailableProfileOption('profile.unavailableDialogue',savedDialogue));dialogue.value=savedDialogue;for(const kind of MEDIA_KINDS){const field=$(kind+'Pack');field.replaceChildren(new Option(uiText('profile.defaultMedia'),'core:default'));const choices=activeMedia(modRecord.library,kind);for(const item of choices)field.append(new Option(item.name+' · '+item.packName,item.id));const ref=supported?p[kind+'Pack']||'core:default':'core:default';if(ref!=='core:default'&&!choices.some(item=>item.id===ref))field.append(unavailableProfileOption('profile.unavailablePreserved',ref));field.value=ref;}const roomField=$('roomPack');roomField.replaceChildren(new Option(uiText('profile.defaultRoom'),'core:default'));const rooms=activeStudyRoom(modRecord.library,'room');for(const room of rooms)roomField.append(new Option(room.name+' · '+room.packName,room.id));const roomRef=supported?p.roomPack||'core:default':'core:default';if(roomRef!=='core:default'&&!rooms.some(room=>room.id===roomRef))roomField.append(unavailableProfileOption('profile.unavailableRoom',roomRef));roomField.value=roomRef;
 if(supported)for(const [key,value] of Object.entries(TRAIT_DEFAULTS)){
   const row=document.createElement('div'),label=document.createElement('label'),meter=document.createElement('input'),readout=document.createElement('small');meter.type='range';meter.min=0;meter.max=100;meter.step=1;meter.value=p.traits[key];meter.dataset.trait=key;meter.setAttribute('aria-label',uiText('personality.trait.'+key+'.label'));label.textContent=uiText('personality.trait.'+key+'.label');label.append(meter);readout.textContent=traitReadout(key,p.traits[key]);meter.oninput=()=>{select.value='core:custom';readout.textContent=traitReadout(key,meter.value);renderPersonalityDraft()};row.append(label,readout);traits.append(row);
 }
 renderPersonalityDraft();for(const [id,field] of [['profileInfoGender','profileGender'],['profileInfoPronouns','profilePronouns'],['profileInfoPersonality','profilePersonality'],['profileInfoDialogue','profileDialogue']]){const el=$(field);$(id).textContent=!supported?uiText('profile.unavailable'):el.value==='custom'?(field==='profileGender'?p.customGender:p.customPronouns):Array.from(el.children).find(o=>o.value===el.value)?.textContent||el.value}
 $('profileDialog').showModal();$('profileEdit').focus();
}
function closeProfile(){$('profileDialog').close();applyCompanionFilters(state.profile?.visualFilters)}
function initProfile(){
 $('profileDialog').onclose=()=>applyCompanionFilters(state.profile?.visualFilters);for(const id of ['profileMonochrome','profileSepia','profileContrast'])$(id).oninput=renderFilterDraft;$('profileFilterReset').onclick=()=>{$('profileMonochrome').value=0;$('profileSepia').value=0;$('profileContrast').value=100;renderFilterDraft()};
 $('profileGenerateName').onclick=generateProfileName;$('profileEdit').onclick=editProfile;$('profileRandomise').onclick=randomiseProfile;
 $('profileOpen').onclick=openProfile;$('profileClose').onclick=$('profileCancel').onclick=closeProfile;
 $('profileGender').onchange=$('profilePronouns').onchange=updateProfileCustomFields;$('profilePersonality').onchange=()=>{const preset=selectedPersonality($('profilePersonality').value);if(preset&&preset.id!=='core:custom')for(const row of $('profileTraits').children){const meter=row.children[0].children[0];meter.value=preset.traits[meter.dataset.trait];row.children[1].textContent=traitReadout(meter.dataset.trait,meter.value)}renderPersonalityDraft()};$('profileDialogue').onchange=renderPersonalityDraft;$('personalityPreview').onclick=()=>{const draft={version:1,personality:$('profilePersonality').value,dialoguePack:$('profileDialogue').value,traits:readPersonalityDraft()};const event=$('profilePreviewEvent').value||'pet';const base=({pet:lines.pet,chatter:lines.talk,arrival:openingGreeting(),correct:['すごい！','Sugoi!','Amazing!'],encourage:['だいじょうぶ！','Daijōbu!','It’s okay!']})[event]||lines.pet;const line=behaviorLine(draft,event,base,{force:true,level:friendshipLevel(state.friendship)});$('personalitySample').textContent=[line[0],line[1],explanationRuntime.dialogue(line).text].join(' · ');if(!state.focus.active&&!document.hidden)speak(line[3]||line[0],true)};
 $('profileForm').onsubmit=e=>{
   e.preventDefault();if(replacingSave||$('profileForm').hidden||!$('profileDialog').open||!profileVersionSupported(state.profile)||!state.profile)return;
   if(($('profileGender').value==='custom'&&!$('profileGenderCustom').value.trim())||($('profilePronouns').value==='custom'&&!$('profilePronounsCustom').value.trim())){$('profileNotice').textContent=uiText('profile.customRequired');return}
   const next=normalizeProfile({...state.profile,visualFilters:readFilterDraft(),...Object.fromEntries(MEDIA_KINDS.map(kind=>[kind+'Pack',$(kind+'Pack').value])),roomPack:$('roomPack').value,personality:$('profilePersonality').value,dialoguePack:$('profileDialogue').value,traits:readPersonalityDraft(),name:$('profileName').value,gender:$('profileGender').value,customGender:$('profileGenderCustom').value,pronouns:$('profilePronouns').value,customPronouns:$('profilePronounsCustom').value});
   const appearance=$('profileAppearance').value;const candidate={...state,profile:next,appearance};
   if(!saveStore.write(candidate)){$('profileNotice').textContent=uiText('profile.saveFailed');return}
   stopModMedia();state.profile=next;state.appearance=appearance;renderRoomDecoration();renderProfileIdentity();closeProfile();
 };
 renderProfileIdentity();
}
initProfile();

function availableModPersonalities(){return activeBehaviorPacks(modRecord.library,'personality')}
function selectedPersonality(id){return personalityPreset(id,availableModPersonalities())}
function behaviorLine(profile,event,base,options={}){const custom=modDialogueLine(profile,event,null,modRecord.library,options);return custom?creatorDialogue(custom):personalityLine(profile,event,base,{...options,extra:availableModPersonalities()})}
function characterLine(event,base,previous=''){return state.expressiveBehavior?behaviorLine(state.profile,event,base,{previous,level:friendshipLevel(state.friendship)}):base}
function characterArrival(base){const extra=characterLine('arrival',null);return composeDialogue(base,extra)}
function readPersonalityDraft(){return Object.fromEntries(Array.from($('profileTraits').children,row=>{const meter=row.children[0].children[0];return [meter.dataset.trait,Number(meter.value)]}))}
function renderPersonalityDraft(){const preset=selectedPersonality($('profilePersonality').value);$('personalityDescription').textContent=(preset&&personalityDescription(preset))||uiText('profile.personalityUnavailable');$('personalitySample').textContent=uiText('profile.previewHint');const dialogue=$('profileDialogue').value;const exists=activeBehaviorPacks(modRecord.library,'dialogue').some(d=>d.id===dialogue);$('dialogueDescription').textContent=uiText(dialogue==='core:default'?'profile.dialogueDefaultDescription':exists?'profile.dialogueModDescription':'profile.dialogueUnavailableDescription');$('personalityPreview').disabled=(!preset&&!exists)||$('personalityFields').disabled}

/* Phase 4: appearance preferences belong to this device, not the companion identity. */
const systemTheme=matchMedia('(prefers-color-scheme: dark)');
function renderTheme(){
 const prefs=state.themePreferences,theme=applyTheme(document.documentElement,prefs,systemTheme.matches,enabledModThemes(modRecord.library));
 for(const tile of $('themeChoices').children)tile.setAttribute('aria-pressed',String(tile.dataset.palette===prefs.palette));
 for(const tile of $('styleChoices').children)tile.setAttribute('aria-pressed',String(tile.dataset.style===prefs.style));
 $('jpFont').value=prefs.jpFont||'default';$('latinFont').value=prefs.latinFont||'default';
 const style=UI_STYLES.find(x=>x.id===prefs.style);
 const missing=prefs.palette!=='system'&&!(prefs.palette==='core:custom'&&prefs.custom)&&![...THEMES,...enabledModThemes(modRecord.library)].some(t=>t.id===prefs.palette);
 $('customSurface').value=theme.tokens.surface;$('customText').value=theme.tokens.text;$('customAccent').value=theme.tokens.accent;
 $('themeSummary').textContent=(missing?uiText('theme.unavailable'):prefs.palette==='system'?uiText('theme.systemResolved',{name:themeLabel(theme)}):themeLabel(theme))+' · '+uiText('theme.style.'+style.id)+(prefs.style==='manga'?uiText('theme.mangaSuffix'):'');
}
function selectTheme(changes){
 if(replacingSave)return false;
 const next=normalizeThemePrefs({...state.themePreferences,...changes});
 if(!saveStore.write({...state,themePreferences:next})){$('themeNotice').textContent=uiText('theme.saveFailed');return false}
 state.themePreferences=next;$('themeNotice').textContent=uiText('theme.saved');renderTheme();return true
}
function themeLabel(theme){return theme.id==='core:custom'?uiText('theme.custom'):theme.id==='system'?uiText('theme.systemChoice'):THEMES.includes(theme)?uiText('theme.palette.'+theme.id.slice(5)):theme.name}
function renderPaletteChoices(){
 const list=$('themeChoices');list.replaceChildren();
 for(const t of [{id:'system',name:'System (automatic)',tokens:resolveTheme({palette:'system'},systemTheme.matches).tokens},...THEMES,...enabledModThemes(modRecord.library)]){
   const tile=document.createElement('button'),swatches=document.createElement('span'),label=document.createElement('strong');tile.type='button';tile.className='theme-choice';tile.dataset.palette=t.id;
   swatches.className='theme-swatches';swatches.setAttribute('aria-hidden','true');for(const k of ['bg-start','surface','accent','text']){const dot=document.createElement('span');dot.style.setProperty('background',t.tokens[k]);swatches.append(dot)}label.textContent=themeLabel(t)+(t.packName?' · '+t.packName:'');tile.append(swatches,label);tile.onclick=()=>selectTheme({palette:t.id});list.append(tile);
 }
}
function initThemes(){
 renderPaletteChoices();const styles=$('styleChoices');
 for(const style of UI_STYLES){const tile=document.createElement('button');tile.type='button';tile.className='ui-style-choice';tile.dataset.style=style.id;tile.textContent=uiText('theme.style.'+style.id);tile.style.setProperty('border-radius',Math.round(16*style.radius)+'px');tile.onclick=()=>selectTheme({style:style.id});styles.append(tile)}
 for(const key of ['jpFont','latinFont'])$(key).onchange=()=>{if(!selectTheme({[key]:$(key).value}))renderTheme()};
 $('fontReset').onclick=()=>selectTheme({jpFont:'default',latinFont:'default'});
 $('themeReset').onclick=()=>selectTheme({palette:'core:light',style:'cute',jpFont:'default',latinFont:'default',custom:null});
 $('customThemeApply').onclick=()=>{try{const base=resolveTheme(state.themePreferences,systemTheme.matches,enabledModThemes(modRecord.library)).tokens;const custom=customThemeTokens(base,{surface:$('customSurface').value,text:$('customText').value,accent:$('customAccent').value});selectTheme({palette:'core:custom',custom})}catch{$('themeNotice').textContent=uiText('theme.customContrast')}};
 systemTheme.addEventListener?.('change',()=>{if(state.themePreferences.palette==='system')renderTheme()});
 renderTheme();
}
initThemes();

/* Phase 7A: separate device-local library; imported gameplay saves never install mods. */
function stopModMedia(){effectsPlayer.stop();reactionPlayer.stop();modMotion?.cancel?.();modMotion=null}
function renderRoomDecoration(){const room=selectedRoom(modRecord.library,state.profile),art=$('roomDecor');art.hidden=!room;if(room){const src=roomArtwork(room);if(art.getAttribute('src')!==src)art.src=src;art.dataset.room=room.id}else{art.removeAttribute('src');art.dataset.room=''}}
function downloadModPackage(pack){try{const blob=new Blob([exportModPackage(pack)],{type:'application/json'}),url=URL.createObjectURL(blob),link=document.createElement('a');link.href=url;link.download=pack.manifest.id+'-v'+pack.manifest.version+'.json';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}catch(e){$('modStatus').textContent=uiText('mod.exportFailed',{detail:modDetail(e.message)})}}
function modDetail(detail){
 switch(detail){
  case 'Stored mods are unavailable or invalid. Built-in themes remain usable. Reset the mod library only if you want to discard installed packs.':return uiText('mod.invalidLibrary');
  case 'Mod library changed or storage is unavailable. Reload and try again.':return uiText('mod.libraryChanged');
  case 'Mod pack exceeds 512 KiB':return uiText('mod.fileLimit');
  case 'Mod library storage limit reached':return uiText('mod.storageLimit');
 }
 const prefix='Mod library could not be saved: ';
 return detail.startsWith(prefix)?uiText('mod.librarySaveFailed',{detail:modDetail(detail.slice(prefix.length))}):detail;
}
function modReason(reason){
 switch(reason){
  case 'Safe mode':return uiText('mod.reason.safe');
  case 'Disabled':return uiText('mod.reason.disabled');
  case 'Active':return uiText('mod.reason.active');
 }
 const range=/^Requires Miguru (.+)–(.+)$/.exec(reason);
 if(range)return uiText('mod.reason.requiresRange',{min:range[1],max:range[2]});
 const min=/^Requires Miguru (.+) or later$/.exec(reason);
 if(min)return uiText('mod.reason.requiresMin',{min:min[1]});
 const missing='Missing or incompatible dependency: ',inactive='Inactive or cyclic dependency: ';
 if(reason?.startsWith(missing))return uiText('mod.reason.missing',{id:reason.slice(missing.length)});
 if(reason?.startsWith(inactive))return uiText('mod.reason.inactive',{id:reason.slice(inactive.length)});
 return reason;
}
function renderMods(){
 stopModMedia();renderRoomDecoration();if($('practiceDialog').open&&(communityStudy||!$('practiceMenu').hidden))studioMenu();
 const list=$('modList');list.replaceChildren();const availability=resolveModAvailability(modRecord.library);
 $('modSafeMode').checked=modRecord.library.safeMode;$('modSafeMode').disabled=!!modRecord.error;
 $('modFile').disabled=!!modRecord.error;
 $('modRecovery').hidden=!modRecord.error;
 $('modCount').textContent=uiText('mod.count',{count:modRecord.library.packs.length,limit:MOD_LIMITS.packs,active:availability.active.size});
 $('modStatus').textContent=modDetail(modRecord.error)||uiText(modRecord.library.safeMode?'mod.safeStatus':'mod.installHint');
 for(const entry of modRecord.library.packs){
  const row=document.createElement('div'),title=document.createElement('strong'),info=document.createElement('small'),actions=document.createElement('div'),toggle=document.createElement('button'),remove=document.createElement('button');
  row.className='mod-entry';row.dataset.pack=entry.pack.manifest.id;row.dataset.active=String(availability.active.has(entry.pack.manifest.id));title.textContent=entry.pack.name;
  info.textContent=entry.pack.manifest.id+' · v'+entry.pack.manifest.version+' · '+(entry.pack.themes?uiText('mod.themesCount',{count:entry.pack.themes.length}):entry.pack.forms?uiText('mod.cosmeticsCount',{skins:entry.pack.forms.length,accessories:entry.pack.accessories.length}):entry.pack.personalities?uiText('mod.behaviorCount',{personalities:entry.pack.personalities.length,dialogues:entry.pack.dialogues.length}):entry.pack.sounds?uiText('mod.mediaCount',{sounds:entry.pack.sounds.length,voices:entry.pack.voices.length,animations:entry.pack.animations.length}):uiText('mod.studyCount',{decks:entry.pack.decks.length,rooms:entry.pack.rooms.length}));
  const status=document.createElement('small');status.className='mod-availability';status.textContent=modReason(availability.reasons.get(entry.pack.manifest.id));const details=document.createElement('small');details.className='mod-metadata';details.textContent=entry.pack.workshop?uiText('mod.author',{name:entry.pack.workshop.author})+(entry.pack.workshop.tags.length?' · '+entry.pack.workshop.tags.join(', '):'')+(entry.pack.workshop.description?' · '+entry.pack.workshop.description:''):'';details.hidden=!entry.pack.workshop;const download=document.createElement('button');download.type='button';download.className='mod-export';download.textContent=uiText('mod.exportPack');download.onclick=()=>downloadModPackage(entry.pack);actions.className='mod-actions';toggle.type=remove.type='button';toggle.className='mod-toggle';remove.className='mod-remove';toggle.textContent=uiText(entry.enabled?'mod.disable':'mod.enable');toggle.setAttribute('aria-pressed',String(entry.enabled));remove.textContent=uiText('mod.remove');
  toggle.onclick=()=>modifyMods('enable',entry.pack.manifest.id,!entry.enabled);
  remove.onclick=()=>{if(confirm(uiText('mod.removeConfirm',{name:entry.pack.name})))modifyMods('remove',entry.pack.manifest.id)};
  actions.append(toggle,download,remove);row.append(title,info,status,details,actions);list.append(row);
 }
 renderPaletteChoices();renderTheme();initAppearance();renderMood();
}
function commitMods(next){
 const result=modStore.write(next,modRecord.raw);
 if(!result.ok){$('modStatus').textContent=modDetail(result.error);$('modSafeMode').checked=modRecord.library.safeMode;return false}
 modRecord=result;modRevision++;renderMods();$('modStatus').textContent=uiText(next.safeMode?'mod.safeSaved':'mod.saved');return true;
}
function modifyMods(action,id,value){
 if(modRecord.error)return false;
 try{return commitMods(changeModLibrary(modRecord.library,action,id,value))}catch(e){$('modStatus').textContent=modDetail(e.message);return false}
}
let modImporting=false;
async function importThemeMod(){
 const input=$('modFile'),file=input.files?.[0];if(!file||modImporting)return;
 modImporting=true;input.disabled=true;
 try{
  if(file.size>MOD_LIMITS.fileBytes)throw Error('Mod pack exceeds 512 KiB');
  const pack=parseModPack(await file.text()),found=modRecord.library.packs.find(x=>x.pack.manifest.id===pack.manifest.id);
  if(modRecord.error)throw Error(modRecord.error);
  if(found&&!confirm(uiText(compareModVersions(pack.manifest.version,found.pack.manifest.version)<0?'mod.downgradeConfirm':'mod.replaceConfirm',{name:found.pack.name,old:found.pack.manifest.version,next:pack.manifest.version}))){$('modStatus').textContent=uiText('mod.cancelled');return}
  if(commitMods(installModPack(modRecord.library,pack,{replace:!!found})))$('modStatus').textContent=uiText('mod.installed',{name:pack.name})+(!resolveModAvailability(modRecord.library).active.has(pack.manifest.id)?' · '+modReason(resolveModAvailability(modRecord.library).reasons.get(pack.manifest.id)):'')+uiText(pack.themes?'mod.themeHint':pack.forms?'mod.cosmeticHint':pack.personalities?'mod.behaviorHint':pack.sounds?'mod.mediaHint':'mod.studyHint');
 }catch(e){$('modStatus').textContent=uiText('mod.rejected',{detail:modDetail(e.message)})}
 finally{modImporting=false;input.value='';input.disabled=!!modRecord.error}
}
function initMods(){
 $('modFile').onchange=importThemeMod;
 $('modSafeMode').onchange=()=>modifyMods('safe',null,$('modSafeMode').checked);
 $('modRecovery').onclick=()=>{if(confirm(uiText('mod.resetConfirm')))commitMods(emptyModLibrary())};
 window.addEventListener('storage',event=>{if(event.key==='miguru-mods-v1'||event.key===null){modRecord=modStore.read();modRevision++;renderMods()}});
 renderMods();
}
initMods();

function normalizeVisualForm(value){return isCosmeticRef(value)?value:normalizeAppearance(value)}
function availableForms(){return [...FORMS,...activeCosmetics(modRecord.library,'form')]}
function saveCosmeticSelection(changes){
 if(replacingSave)return false;
 const next={...state,...changes};
 if(!saveStore.write(next)){$('cosmeticStatus').textContent=uiText('mod.cosmeticSaveFailed');return false}
 Object.assign(state,changes);renderAppearance();renderCosmeticChoices();return true
}
function renderCosmeticChoices(){
 const list=$('cosmeticChoices');list.replaceChildren();
 const available=activeCosmetics(modRecord.library,'accessory');
 let unavailable=false;
 for(const slot of COSMETIC_SLOTS){
  const row=document.createElement('label'),select=document.createElement('select');row.textContent=uiText('shop.'+slot);select.dataset.slot=slot;
  function option(value,name){const el=document.createElement('option');el.value=value;el.textContent=name;select.append(el)}
  option('',uiText('mod.useShopEquipment'));
  for(const item of available.filter(i=>i.slot===slot))option(item.id,item.name+' · '+item.packName);
  const current=state.cosmetics[slot]||'';
  if(current&&!available.some(i=>i.slot===slot&&i.id===current)){option(current,uiText('mod.unavailableSaved'));unavailable=true}
  select.value=current;select.onchange=()=>saveCosmeticSelection({cosmetics:normalizeCosmetics({...state.cosmetics,[slot]:select.value})});
  row.append(select);list.append(row);
 }
 $('cosmeticStatus').textContent=uiText(unavailable?'mod.cosmeticUnavailable':'mod.cosmeticNote');
}

/* Local feedback preview: never transmits reports or reads game save data. */
function initFeedback(){
 const key='miguru-feedback-draft-v1',ids=['feedbackType','feedbackCategory','feedbackDescription','feedbackSteps','feedbackTechnical'];
 const status=message=>{$('feedbackStatus').textContent=message};
 const draft=()=>Object.fromEntries(ids.map(id=>[id,id==='feedbackTechnical'?$(id).checked:$(id).value]));
 try{const saved=JSON.parse(localStorage.getItem(key)||'null');if(saved&&typeof saved==='object')for(const id of ids){if(id==='feedbackTechnical'){if(typeof saved[id]==='boolean')$(id).checked=saved[id]}else if(typeof saved[id]==='string')$(id).value=saved[id].slice(0,id==='feedbackDescription'?4000:2000)}}catch{}
 function store(){try{localStorage.setItem(key,JSON.stringify(draft()));status(uiText('feedback.saved'))}catch{status(uiText('feedback.storageFailed'))}}
 for(const id of ids)$(id).oninput=store;
 function report(){const d=draft();if(!d.feedbackDescription.trim()){status(uiText('feedback.enterDescription'));return null}return ['Miguru feedback',d.feedbackType,d.feedbackCategory,'Description: '+d.feedbackDescription,'Steps: '+d.feedbackSteps,...(d.feedbackTechnical?['Version: 0.9.79','Platform: '+(navigator.userAgentData?.platform||navigator.platform||'Unknown')]:[])].join('\n')}
 $('feedbackCopy').onclick=async()=>{const value=report();if(!value)return;try{await navigator.clipboard.writeText(value);status(uiText('feedback.copied'))}catch{status(uiText('feedback.clipboardFailed'))}};
 $('feedbackExport').onclick=()=>{const value=report();if(!value)return;const url=URL.createObjectURL(new Blob([value],{type:'text/plain;charset=utf-8'})),link=document.createElement('a');link.href=url;link.download='miguru-feedback.txt';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);status(uiText('feedback.exported'))};
 $('feedbackClear').onclick=()=>{$('feedbackType').value='bug';$('feedbackCategory').value='General';$('feedbackDescription').value='';$('feedbackSteps').value='';$('feedbackTechnical').checked=true;try{localStorage.removeItem(key);status(uiText('feedback.cleared'))}catch{status(uiText('feedback.clearFailed'))}};
}
initFeedback();


// One submenu at a time, retaining existing controls and their saved semantics.
const SETTINGS_PAGES=['appearance','language','learning','audio','behavior','content','device','help'];
function showSettingsPage(page='',focus=false){
 const selected=SETTINGS_PAGES.includes(page)?page:'';
 for(const id of SETTINGS_PAGES)$('settingsPage-'+id).hidden=id!==selected;
 $('settingsMenu').hidden=!!selected;$('settingsBack').hidden=!selected;
 $('settingsDialog').scrollTop=0;
 if(focus)(selected?$('settingsBack'):$('settingsMenu-appearance')).focus();
}
for(const id of SETTINGS_PAGES)$('settingsMenu-'+id).onclick=()=>showSettingsPage(id,true);
$('settingsBack').onclick=()=>showSettingsPage('',true);
// Keep keyboard navigation inside the active settings page, including its index.
$('settingsDialog').onkeydown=e=>{
 if(e.key!=='Tab')return;
 const items=Array.from($('settingsDialog').querySelectorAll('button,input,select,textarea,a[href],summary,[tabindex]')).filter(el=>el.tabIndex>=0&&!el.matches(':disabled')&&el.getClientRects().length>0&&getComputedStyle(el).visibility!=='hidden');
 if(!items.length)return;
 const first=items[0],last=items.at(-1),active=document.activeElement;
 if(e.shiftKey&&active===first){e.preventDefault();last.focus()}
 else if(!e.shiftKey&&active===last){e.preventDefault();first.focus()}
};
function restoreSettingsLanguagePage(){
 let restore=false;
 try{restore=sessionStorage.getItem('miguru-return-language-v1')==='yes';sessionStorage.removeItem('miguru-return-language-v1')}catch{}
 if(restore){$('settings').onclick();showSettingsPage('language');$('languagePanel').open=true;$('interfaceLanguage').focus();$('languageStatus').textContent=uiText('language.saved')}
}

// Only reviewed release languages are offered. Japanese draft is intentionally not loaded.
// Preferences do not mutate game state and cannot establish DLC ownership.
function initLanguageSettings(){
 const store=languagePreferenceStore,availability=localeRuntime.availability;
 let requested=store.read();
 const fields={interface:$('interfaceLanguage'),explanations:$('explanationLanguage')};
 function render(message=''){
  const effective=resolveLanguagePreferences(requested,availability,null);
  for(const [kind,field] of Object.entries(fields)){
   const choices=languageChoices(kind,availability,null);
   const options=choices.map(entry=>{const option=new Option(entry.name,entry.id);option.lang=entry.id;return option});
   if(kind==='explanations')options.unshift(new Option(uiText('language.match'),'match'));
   const selected=requested[kind];
   if(selected!=='match'&&!choices.some(entry=>entry.id===selected)){
    const entry=LANGUAGES.find(x=>x.id===selected);const option=new Option(uiText('language.unavailable',{name:entry.name}),selected);option.disabled=true;options.push(option);
   }
   field.replaceChildren(...options);field.value=selected;
  }
  const fallback=requested.interface!==effective.interface||(requested.explanations!=='match'&&requested.explanations!==effective.explanations)||(requested.explanations==='match'&&effective.explanations!==effective.interface);
  $('languageStatus').textContent=message||(fallback?uiText('language.fallback'):'');
 }
 for(const [kind,field] of Object.entries(fields))field.onchange=()=>{
  const selected=field.value;
  if(!(kind==='explanations'&&selected==='match')&&!languageChoices(kind,availability,null).some(x=>x.id===selected)){render();return}
  const next={...requested,[kind]:selected};
  if(store.write(next)){requested=next;const effective=resolveLanguagePreferences(next,availability,null);if(effective.interface!==localeRuntime.effective.interface||effective.explanations!==localeRuntime.effective.explanations){try{sessionStorage.setItem('miguru-return-language-v1','yes')}catch{}location.reload();return}render(uiText('language.saved'))}else render(uiText('language.failed'));
 };
 render();
}
if(typeof document.querySelectorAll==='function'){initLanguageSettings();restoreSettingsLanguagePage()}
