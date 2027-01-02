/* Calorie estimates: MET x weight in kg x hours, or calories per kg per km for running and walking.
   METs follow the Compendium of Physical Activities, rounded. Figures include resting burn.
   Returns null when an entry can't be estimated. */
const EFFORT={1:2.5,2:4.5,3:7};
function kcal(e,kg,own){const n=x=>+x>0?+x:0,v=n(e.v),m=n(e.min),by=(met,mn)=>mn?met*kg*mn/60:null;if(!kg)return null;
 switch(e.t){
 case'running':return v?1*kg*v:null;
 case'walking':return v?.75*kg*v:null;
 case'cycling':{if(!v)return null;const h=m?v/(m/60):18;return by(h<16?4:h<19.5?6.8:h<22.5?8:h<26?10:12,m||v/18*60)}
 case'swimming':{if(!v)return null;const t=m||v/40;return by(v/t>=45?8.3:5.8,t)}
 case'squats':return by(5,v/25);
 case'pushups':return by(7.5,v/20);
 case'plank':return by(2.8,v/60);
 case'stretching':return by(2.3,v);
 case'gym':return by(5,v);
 case'strength':return m?by(5,m):by(3.5,n(e.sets)*2)}
 if(!own)return null;
 const u=String(own.u).trim().toLowerCase(),met=EFFORT[own.l]||EFFORT[2];
 if(/^min(ute)?s?$/.test(u))return by(met,v);if(/^(h|hrs?|hours?)$/.test(u))return by(met,v*60);if(/^(s|secs?|seconds?)$/.test(u))return by(met,v/60);
 if(/^(reps?|times)$/.test(u))return by(met,v/20);if(/^steps?$/.test(u))return v?.75*kg*v/1300:null;
 return by(met,m)}
if(typeof module!=='undefined')module.exports={kcal};
