const assert=require('node:assert/strict');
(async()=>{
 const {normalizeDailyActivities,recordDailyActivity,dailyActivitySnapshot}=await import('../daily-activities.js');
 const now=new Date(2026,11,6,23,59,0).getTime(),tomorrow=new Date(2026,11,7,0,0,0).getTime();
 let s=normalizeDailyActivities(null,now);assert.equal(s.goal,3);assert.deepEqual(s.completed,[]);
 s=recordDailyActivity(s,'pet',now);s=recordDailyActivity(s,'pet',now);assert.deepEqual(s.completed,['pet']);
 s=recordDailyActivity(s,'invalid',now);assert.deepEqual(s.completed,['pet']);
 s=recordDailyActivity(s,'talk',now);s=normalizeDailyActivities(JSON.parse(JSON.stringify(s)),now);assert.equal(s.completed.length,2);
 assert.equal(dailyActivitySnapshot({...s,goal:1},now).goalMet,true);assert.equal(dailyActivitySnapshot({...s,goal:1},now).chestEligible,false);
 s=recordDailyActivity(s,'word',now);assert.equal(dailyActivitySnapshot(s,now).chestEligible,true);
 assert.equal(dailyActivitySnapshot(s,now).minutes,1);
 s=normalizeDailyActivities({...s,goal:4},tomorrow);assert.equal(s.goal,4);assert.deepEqual(s.completed,[]);
 assert.equal(dailyActivitySnapshot(s,now).clockPaused,true);assert.deepEqual(recordDailyActivity(s,'quiz',now).completed,[]);
 assert.deepEqual(normalizeDailyActivities({version:1,day:'2026-02-30',goal:99,completed:['pet','pet']},now).completed,[]);
 console.log('Daily activities: migration, persistence, unique credit, goal independence, midnight and rollback passed');
})().catch(e=>{console.error(e);process.exitCode=1});
