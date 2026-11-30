// Timetables and dialogue are environmental fiction, not archive records.
const routines={
  gardener:{shift:[6,17],day:"Tending the beds",late:"Putting the tools away",rain:"Checking the soaked beds",end:2,wet:1},
  reader:{shift:[7,19],day:"Reading on the bench",late:"Finishing a chapter",rain:"Shielding the book",end:0,wet:0},
  courier:{shift:[5.5,19.5],day:"Delivering a parcel",late:"Waiting at the library",rain:"Sheltering at the library",end:0,wet:5},
  "visitor-green":{shift:[8,18.5],day:"Walking with a friend",late:"Pausing by the court",rain:"Leaving the fountain path",end:3,wet:3},
  "visitor-gold":{shift:[8.8,20],day:"Watching the fountain",late:"Taking a last look",rain:"Leaving the fountain path",end:3,wet:3},
  merchant:{shift:[7,17.7],day:"Serving the fruit stall",late:"Counting the fruit crates",rain:"Checking the stall cover",end:3,wet:0},
  "town-customer":{shift:[9.5,18.8],day:"Making the market rounds",late:"Waiting near the stalls",rain:"Stepping off the market lane",end:4,wet:4},
  smith:{shift:[6.8,17.2],day:"Testing a hinge",late:"Putting the tools away",rain:"Waiting for the anvil to dry",end:2,wet:2},
  baker:{shift:[5,16.8],day:"Tending the bakehouse",late:"Cooling the last loaves",rain:"Keeping the bakehouse going",end:0,wet:null}
};
export function townRoutine(id,s){
  const d=routines[id];
  if(!d)return null;
  if(s.rain>.53&&d.wet!==null)return {mode:"rain",activity:d.rain,stop:d.wet};
  if(s.hour<d.shift[0]||s.hour>=d.shift[1])return {mode:"late",activity:d.late,stop:d.end};
  return {mode:"day",activity:d.day,stop:null};
}
export const repeats={
  gardener:"Back again? The thyme is still refusing to mind its own bed.",
  reader:"I put a leaf between the pages this time.",
  courier:"If you’re still walking, I must not have sent you far enough.",
  "visitor-green":"Has the captain of that leaf boat returned?",
  "visitor-gold":"You haven’t started calling it a boat as well, have you?",
  merchant:"You came back. The crooked pears will take that personally.",
  "town-customer":"Still taking the long way around the square?",
  smith:"No rattles this time, I hope.",
  baker:"I set the book-shaped loaf aside. No ink on this one."
};
const weatherTalk={
  gardener:["No need to water now. I’m checking where the beds hold too much of it.","If the light stays like this, the thyme will be just fine."],
  reader:["One drop on a page turns into three, somehow.","A little breeze turns the pages for me. It never picks the right one."],
  courier:["Wet string is harder to undo than a knot in dry string. I’m giving it a moment.","A clear path and a dry parcel. A good enough day."],
  "visitor-green":["Even the leaf boat has given up its parade.","Listen to the water when the wind drops. That’s why we stopped."],
  "visitor-gold":["Rain settles the argument. It’s a leaf with a leak.","The breeze has carried our little argument all the way across the court."],
  merchant:["I can dry the crates. It’s the paper labels I worry about.","Pears like a little shade. So do I, come to think of it."],
  "town-customer":["I can wait for the rain. The ribbon can’t.","The wind nearly made away with my shopping list."],
  smith:["No use striking a wet anvil to judge the ring.","On a quiet day you can hear a loose pin from halfway across the yard."],
  baker:["Rain makes the doorstep slick. Come straight in.","The draft cools the loaves faster if I leave the door ajar."]
};
export function townWeatherReply(id,s){
  if(s.rain>.17)return weatherTalk[id]?.[0];
  if(s.mist>.45)return "The mist softens the street. Keep to the lamps and the broad path.";
  return weatherTalk[id]?.[1];
}
