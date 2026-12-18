/* 365-day full-body program for a beginner chasing muscle + strength, 3 lifting days / week (~60 min).
   Weekly rhythm (relative to your start date): Day 1 Session A · Day 2 Recovery · Day 3 Session B ·
   Day 4 Recovery · Day 5 Session C · Day 6 Zone-2 cardio · Day 7 Rest. */
(function () {
  const X = (id, sets, reps, rest, note) => ({ id, sets, reps, rest, note });

  const PHASES = [
    {
      key: 'foundation', name: 'Foundation', weeks: [1, 4], color: '#5ac8fa',
      goal: 'Learn the movement patterns, build work capacity and find your starting weights.',
      progression: 'Pick weights you could lift 3–4 more times (RPE 6–7). When you hit the top of the rep range on every set with clean form, add the smallest weight jump next session. Film one set per exercise each week and compare it to the cues.',
      rpe: ['6', '6–7', '7', '7'],
      sessions: {
        A: [X('goblet_squat', 3, '10', 90), X('db_bench_press', 3, '10', 90), X('lat_pulldown', 3, '10', 90), X('db_rdl', 3, '10', 90), X('plank', 3, '30s', 60)],
        B: [X('leg_press', 3, '12', 90), X('push_up', 3, 'AMRAP', 90, 'Stop 2 reps before failure. Use a bench (incline) if needed.'), X('seated_cable_row', 3, '10', 90), X('glute_bridge', 3, '12', 60), X('dead_bug', 3, '8/side', 60)],
        C: [X('reverse_lunge', 3, '8/side', 90), X('db_shoulder_press', 3, '10', 90), X('one_arm_db_row', 3, '10/side', 60), X('leg_curl', 3, '12', 60), X('farmers_carry', 3, '30s', 60)],
      },
    },
    {
      key: 'linear', name: 'Linear Progression', weeks: [5, 12], color: '#34c759',
      goal: 'Introduce the barbell lifts and add weight almost every session. This is the fastest strength gain you will ever see, so make the most of it.',
      progression: '★ Main lifts: if you complete all reps, add 5 lb / 2.5 kg to squat and deadlift and 2.5–5 lb / 1–2.5 kg to bench and press next session. Miss reps twice at the same weight: drop 10% and build back up. Accessories: double progression (hit the top of the range on all sets, then add weight).',
      rpe: ['7', '7', '7–8', '8'],
      sessions: {
        A: [X('back_squat', 3, '5', 180), X('bench_press', 3, '5', 180), X('lat_pulldown', 3, '8–10', 90), X('db_rdl', 3, '8', 90), X('hanging_knee_raise', 3, '8–12', 60)],
        B: [X('deadlift', 2, '5', 180), X('overhead_press', 3, '5', 150), X('seated_cable_row', 3, '8–10', 90), X('reverse_lunge', 3, '8/side', 90), X('face_pull', 3, '15', 60), X('pallof_press', 2, '10/side', 45)],
        C: [X('back_squat', 3, '5', 180), X('incline_db_press', 3, '8–10', 120), X('pull_up', 3, '5–8', 120, 'Use the assisted machine or a band so every rep is clean.'), X('hip_thrust', 3, '10', 90), X('db_curl', 2, '12', 60), X('triceps_pushdown', 2, '12', 60)],
      },
    },
    { key: 'deload1', name: 'Deload', weeks: [13, 13], deloadOf: 'linear', color: '#8e8e93' },
    {
      key: 'hypertrophy', name: 'Hypertrophy', weeks: [14, 25], color: '#ff9f0a',
      goal: 'Build muscle with more sets in moderate rep ranges. More muscle now means a bigger strength ceiling later.',
      progression: 'Double progression: stay at a weight until you hit the top of the rep range on every set, then add weight and restart at the bottom of the range. The last set of each exercise should finish 1–2 reps short of failure. Superset the last two accessories to stay near 60 minutes.',
      rpe: ['7', '7–8', '8', '8–9'],
      sessions: {
        A: [X('back_squat', 4, '6–8', 150), X('bench_press', 3, '6–8', 150), X('barbell_row', 3, '8–10', 90), X('leg_curl', 3, '10–12', 45, 'Superset with lateral raises.'), X('lateral_raise', 3, '12–15', 45), X('hanging_knee_raise', 2, '10–12', 45)],
        B: [X('romanian_deadlift', 3, '8–10', 120), X('incline_db_press', 3, '8–12', 90), X('lat_pulldown', 3, '8–12', 90), X('bulgarian_split_squat', 3, '8–10/side', 60), X('face_pull', 3, '15', 45, 'Superset with hammer curls.'), X('hammer_curl', 3, '10–12', 45)],
        C: [X('leg_press', 3, '10–12', 120), X('overhead_press', 4, '6–8', 120), X('seated_cable_row', 3, '10–12', 90), X('hip_thrust', 3, '8–12', 90), X('triceps_pushdown', 3, '10–12', 45, 'Superset with calf raises.'), X('calf_raise', 3, '12–15', 45)],
      },
    },
    { key: 'deload2', name: 'Deload', weeks: [26, 26], deloadOf: 'hypertrophy', color: '#8e8e93' },
    {
      key: 'strength', name: 'Strength', weeks: [27, 38], color: '#ff453a',
      goal: 'Turn your new muscle into strength. Heavier main lifts in lower rep ranges with longer rests.',
      progression: '★ Main lifts: in week 1 work up to 5×5 at RPE 7. Add 5 lb / 2.5 kg each week while bar speed stays crisp. If a set reaches RPE 9, hold the weight for a week. Accessories: double progression.',
      rpe: ['7', '7–8', '8', '8–9'],
      sessions: {
        A: [X('back_squat', 4, '5', 180), X('bench_press', 4, '5', 180), X('barbell_row', 3, '6–8', 120), X('leg_curl', 2, '8–10', 60), X('farmers_carry', 2, '40s', 60)],
        B: [X('deadlift', 3, '5', 180), X('overhead_press', 4, '5', 150), X('pull_up', 3, '5–8', 120), X('bulgarian_split_squat', 2, '8/side', 60), X('face_pull', 2, '15', 45, 'Superset with dead bugs.'), X('dead_bug', 2, '10/side', 45)],
        C: [X('front_squat', 3, '6', 150), X('incline_db_press', 3, '8', 120), X('lat_pulldown', 3, '8–10', 90), X('hip_thrust', 3, '8', 90), X('db_curl', 2, '10', 45, 'Superset with pushdowns.'), X('triceps_pushdown', 2, '10', 45)],
      },
    },
    { key: 'deload3', name: 'Deload', weeks: [39, 39], deloadOf: 'strength', color: '#8e8e93' },
    {
      key: 'peak', name: 'Peak (Heavy / Volume / Medium)', weeks: [40, 51], color: '#bf5af2',
      goal: 'Use daily undulating periodization (heavy, light and medium days) to drive strength and size together before testing in week 52.',
      progression: 'Heavy day A: 4×4 at RPE 8. Add weight when the last set feels RPE 7. Volume day B: 12–15 reps, short rests, chase the pump. Medium day C: RPE 7–8, add weight when you hit all reps. Superset accessories on day B.',
      rpe: ['7–8', '8', '8–9', '8–9'],
      sessions: {
        A: [X('back_squat', 4, '4', 180), X('bench_press', 4, '4', 180), X('pull_up', 3, '5', 120), X('romanian_deadlift', 3, '6', 120), X('farmers_carry', 2, '40s', 60)],
        B: [X('leg_press', 3, '15', 90), X('incline_db_press', 3, '12', 75), X('seated_cable_row', 3, '12', 75), X('reverse_lunge', 2, '12/side', 60), X('lateral_raise', 3, '15', 30, 'Superset with hammer curls.'), X('hammer_curl', 3, '12', 30), X('pallof_press', 2, '12/side', 30)],
        C: [X('deadlift', 3, '5', 180), X('overhead_press', 3, '8', 120), X('one_arm_db_row', 3, '10/side', 60), X('leg_curl', 3, '10', 45, 'Superset with pushdowns.'), X('triceps_pushdown', 3, '12', 45), X('calf_raise', 2, '15', 30, 'Superset with knee raises.'), X('hanging_knee_raise', 2, '12', 30)],
      },
    },
    {
      key: 'test', name: 'Test Week', weeks: [52, 53], color: '#ffd60a',
      goal: 'See how far you have come. Work up to a solid 5-rep max on the main lifts, then celebrate and plan year two.',
      progression: 'Warm up thoroughly. Add weight in small jumps until a set of 5 feels RPE 9 (about 1 rep left in the tank). Do not grind or chase a true max. Compare against your Week 5 numbers on the Progress tab.',
      rpe: ['9', '—'],
      sessions: {
        A: [X('back_squat', 1, '5RM', 240, 'Ramp up: bar ×10, 50% ×5, 70% ×3, 85% ×2, then 5RM attempts.'), X('bench_press', 1, '5RM', 240), X('lat_pulldown', 2, '10', 90), X('plank', 2, '45s', 60)],
        B: [X('deadlift', 1, '5RM', 240), X('overhead_press', 1, '5RM', 240), X('pull_up', 1, 'Max reps', 180, 'Unassisted if you can. Record bodyweight reps.'), X('face_pull', 2, '15', 60)],
        C: [X('goblet_squat', 2, '10', 90), X('push_up', 2, 'Max reps', 90), X('seated_cable_row', 2, '12', 60), X('hip_thrust', 2, '12', 60), X('farmers_carry', 2, '40s', 60)],
      },
    },
  ];
  const byKey = Object.fromEntries(PHASES.map((p) => [p.key, p]));

  const WEEK = ['A', 'recovery', 'B', 'recovery', 'C', 'cardio', 'rest'];
  const SESSION_NAMES = {
    A: 'Session A · Full Body', B: 'Session B · Full Body', C: 'Session C · Full Body',
  };
  const TEST_NAMES = { A: 'Test Day 1 · Squat & Bench', B: 'Test Day 2 · Deadlift, Press & Pull-ups', C: 'Celebration Session · Light Full Body' };

  const WARMUP = [
    '5 min easy bike, rower or incline walk',
    '10 bodyweight squats · 10 hip hinges · 10 arm circles each way',
    '10 light face pulls or band pull-aparts',
    '★ Main lifts ramp: empty bar ×10 → ~50% ×5 → ~70% ×3 → ~85% ×1 → working sets',
    'Other exercises: 1 lighter set of 8 before your working sets',
  ];

  const MOBILITY = [
    { name: 'Cat–cow', dose: '10 slow reps' },
    { name: "World's greatest stretch", dose: '5 / side' },
    { name: 'Half-kneeling hip flexor stretch', dose: '45 s / side' },
    { name: 'Thoracic rotations (side-lying open book)', dose: '8 / side' },
    { name: '90/90 hip switches', dose: '8 / side' },
    { name: 'Deep goblet squat hold (bodyweight)', dose: '2 × 30 s' },
    { name: 'Dead hang from a bar', dose: '2 × 20–30 s' },
  ];

  function deloadOf(sessions) {
    const out = {};
    for (const k in sessions)
      out[k] = sessions[k].map((x) => ({ ...x, sets: Math.max(2, Math.round(x.sets * 0.6)), note: 'Deload: use about 60% of last week\'s weight. Smooth, fast reps.' }));
    return out;
  }

  function phaseForWeek(w) {
    return PHASES.find((p) => w >= p.weeks[0] && w <= p.weeks[1]) || PHASES[PHASES.length - 1];
  }

  function getDay(n) {
    n = Math.max(1, Math.min(365, n));
    const week = Math.ceil(n / 7), dow = (n - 1) % 7;
    const ph = phaseForWeek(week);
    const isDeload = !!ph.deloadOf;
    const src = isDeload ? byKey[ph.deloadOf] : ph;
    const sessions = isDeload ? deloadOf(src.sessions) : src.sessions;
    const weekInPhase = week - ph.weeks[0];
    const rpe = isDeload ? '5–6' : (src.rpe[weekInPhase % src.rpe.length] || src.rpe[0]);
    let type = WEEK[dow];
    const d = {
      n, week, dow, phase: ph, phaseName: isDeload ? `Deload (after ${src.name})` : ph.name,
      isDeload, rpe, type, color: ph.color,
      goal: isDeload ? 'Recovery week. Lighter weights and fewer sets let your body absorb the last block so you come back stronger.' : ph.goal,
      progression: isDeload ? 'Use about 60% of your recent working weights. Leave every set feeling you had 4+ reps left. No new personal records this week.' : ph.progression,
    };
    if (n === 365) {
      return { ...d, type: 'review', title: 'Day 365 · Year Review', items: [] };
    }
    if (type === 'A' || type === 'B' || type === 'C') {
      d.session = type;
      d.title = ph.key === 'test' ? TEST_NAMES[type] : SESSION_NAMES[type];
      d.items = sessions[type];
      d.minutes = estMinutes(d.items);
    } else if (type === 'recovery') {
      d.title = 'Active Recovery';
      d.items = [];
    } else if (type === 'cardio') {
      d.title = 'Zone-2 Cardio (optional)';
      d.items = [];
    } else {
      d.title = 'Rest Day';
      d.items = [];
    }
    return d;
  }

  function estMinutes(items) {
    let s = 8 * 60; // general warm-up
    for (const x of items) {
      s += 120; // set-up + 1–3 ramp-up sets
      const perSide = /side/.test(x.reps) ? 2 : 1;
      s += x.sets * (45 * perSide + x.rest * (/[Ss]uperset/.test(x.note || '') ? 0.3 : 1));
    }
    return Math.round(s / 60 / 5) * 5;
  }

  window.PROGRAM = { PHASES, getDay, phaseForWeek, WARMUP, MOBILITY, WEEK };
})();
