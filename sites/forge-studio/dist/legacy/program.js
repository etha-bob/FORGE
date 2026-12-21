// Slot numbers are persistent substitution keys from the original routine, independent of display order.
window.ForgeProgram = [
  { key:'lowerA', minutes:50, name:'Lower A', kicker:'Squat · Hinge', accent:'#23d3a0', exercises:[
    { id:'goblet-squat', n:'DB Goblet Squat', slot:0, sets:3, rep:'8–12', rest:150, sw:70, sr:8 },
    { id:'romanian-deadlift', n:'DB Romanian Deadlift', slot:1, sets:3, rep:'8–12', rest:150, sw:60, sr:8 },
    { id:'bulgarian-split-squat', n:'DB Bulgarian Split Squat', slot:2, sets:2, rep:'8–12', rest:120, sw:35, sr:8, note:'Per leg — log the weaker side.' },
    { id:'calf-raise', n:'Standing DB Calf Raise', slot:3, sets:2, rep:'12–20', rest:90, sw:65, sr:12 },
    { id:'captains-chair-leg-raise', n:'Captain’s Chair Leg Raise', slot:4, sets:2, rep:'8–15', rest:90, sw:0, sr:8, bodyweight:true, note:'Support your forearms. Curl your pelvis up and lower without swinging.' },
  ]},
  { key:'upperA', minutes:60, name:'Upper A', kicker:'Chest · Back', accent:'#ff2e3f', exercises:[
    { id:'flat-db-bench', n:'Flat DB Bench Press', slot:1, sets:3, rep:'6–10', rest:180, sw:55, sr:6 },
    { id:'pull-up', n:'Pull-Up Progression', slot:0, sets:2, rep:'3–6', rest:180, sw:0, sr:3, bodyweight:true, note:'Leave 1–2 reps in reserve. Use foot assistance as needed.' },
    { id:'one-arm-row', n:'One-Arm DB Row', slot:2, sets:3, rep:'8–12', rest:120, sw:45, sr:8, note:'Each arm — log the weaker side.' },
    { id:'incline-db-press', n:'Incline DB Press', slot:4, sets:2, rep:'10–15', rest:120, sw:35, sr:10 },
    { id:'lateral-raise', n:'DB Lateral Raise', slot:5, sets:3, rep:'12–20', rest:90, sw:15, sr:12 },
    { id:'bicep-curl', n:'DB Bicep Curl', slot:6, sets:2, rep:'10–15', rest:120, sw:25, sr:10, note:'Use the same weight for both sets. Leave 1–2 reps in reserve on set one.' },
    { id:'overhead-triceps', n:'DB Overhead Triceps Ext.', slot:7, sets:2, rep:'10–15', rest:90, sw:40, sr:10 },
  ]},
  { key:'lowerB', minutes:60, name:'Lower B', kicker:'Unilateral · Glutes', accent:'#14b8e0', exercises:[
    { id:'bulgarian-split-squat', n:'DB Bulgarian Split Squat', slot:0, sets:3, rep:'8–12', rest:150, sw:35, sr:8, note:'Per leg — log the weaker side.' },
    { id:'hip-thrust', n:'DB Hip Thrust', slot:1, sets:3, rep:'10–15', rest:120, sw:50, sr:10, note:'Upper back on bench; hold one dumbbell across the hips.' },
    { id:'reverse-lunge', n:'DB Reverse Lunge', slot:2, sets:2, rep:'8–12', rest:120, sw:30, sr:8, note:'Per leg — log the weaker side.' },
    { id:'single-leg-rdl', n:'Single-Leg DB Romanian Deadlift', slot:3, sets:2, rep:'8–12', rest:120, sw:35, sr:8, note:'Per leg. Use the bench lightly for balance if needed.' },
    { id:'calf-raise', n:'DB Single-Leg Calf Raise', slot:4, sets:2, rep:'12–20', rest:90, sw:30, sr:12, note:'Per leg.' },
    { id:'plank', n:'Side Plank', slot:5, sets:2, rep:'30–60s', rest:60, sw:0, sr:30, bodyweight:true, metric:'sec', note:'Log seconds for the weaker side.' },
  ]},
  { key:'upperB', minutes:60, name:'Upper B', kicker:'Incline · Shoulders', accent:'#ff5a47', exercises:[
    { id:'incline-db-press', n:'Incline DB Press', slot:0, sets:3, rep:'8–12', rest:150, sw:40, sr:8, note:'Set the bench to 30°.' },
    { id:'pull-up', n:'Pull-Up Progression', slot:2, sets:1, rep:'3–6', rest:180, sw:0, sr:3, bodyweight:true, note:'One clean practice set. Leave 2 reps in reserve for climbing.' },
    { id:'chest-supported-row', n:'Chest-Supported DB Row', slot:1, sets:2, rep:'8–12', rest:120, sw:50, sr:8 },
    { id:'shoulder-press', n:'Seated DB Shoulder Press', slot:3, sets:2, rep:'8–12', rest:120, sw:30, sr:8 },
    { id:'lateral-raise', n:'DB Lateral Raise', slot:5, sets:3, rep:'12–20', rest:90, sw:15, sr:12 },
    { id:'reverse-fly', n:'Chest-Supported Reverse Fly', slot:8, sets:2, rep:'12–20', rest:90, sw:5, sr:12, note:'Start with 5–10 lb. Keep your chest on the bench.' },
    { id:'hammer-curl', n:'DB Hammer Curl', slot:6, sets:2, rep:'10–15', rest:120, sw:25, sr:10, note:'Leave 1–2 reps in reserve before Sunday climbing.' },
    { id:'skull-crusher', n:'DB Skull Crusher', slot:7, sets:2, rep:'10–15', rest:90, sw:20, sr:10 },
  ]},
];
