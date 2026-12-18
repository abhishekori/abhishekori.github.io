/* Exercise library. Each entry carries coaching content plus an `anim` block
   (keyframed poses for js/figure.js). Muscle ids match js/bodymap.js. */
(function () {
  const STAND = [112, 182];
  const hang = { u: 0, l: 0 };
  const benchFlat = (x, y, w) => [
    { t: 'slab', a: [x, y + 4], b: [x + w, y + 4], w: 8, z: [-14, 14], c: 'pad' },
    { t: 'slab', a: [x + 10, y + 8], b: [x + 10, 186], w: 4, z: [-11, 11] },
    { t: 'slab', a: [x + w - 10, y + 8], b: [x + w - 10, 186], w: 4, z: [-11, 11] },
  ];
  const seat = (x, y, w) => [
    { t: 'slab', a: [x, y + 4], b: [x + w, y + 4], w: 8, z: [-15, 15], c: 'pad' },
    { t: 'slab', a: [x + w / 2, y + 8], b: [x + w / 2, 182], w: 5, z: [-3, 3] },
    { t: 'slab', a: [x + w / 2 - 16, 184], b: [x + w / 2 + 16, 184], w: 4, z: [-16, 16] },
  ];

  const E = {
    // ---------------- LEGS ----------------
    goblet_squat: {
      name: 'Goblet Squat', cat: 'Legs', eq: 'Dumbbell', level: 'Beginner',
      primary: ['quads', 'glutes'], secondary: ['adductors', 'abs', 'lower_back'],
      steps: [
        'Hold one dumbbell vertically against your chest, elbows pointing down.',
        'Stand with feet shoulder-width apart, toes turned out 15–30°.',
        'Brace your core, then sit your hips down and back between your heels.',
        'Go as deep as you can with a neutral back, ideally thighs at or below parallel.',
        'Drive through the whole foot to stand tall, squeezing your glutes at the top.',
      ],
      cues: ['Chest proud, elbows inside the knees', 'Knees track over the toes', 'Whole foot stays on the floor'],
      mistakes: ['Heels lifting', 'Knees caving inward', 'Rounding the lower back at the bottom'],
      alt: ['leg_press', 'back_squat'],
      anim: {
        kf: [
          { h: [106, 99], t: 2, L: { a: STAND, fz: 15, ko: 2 }, A: { u: 20, l: 160, hz: 5 } },
          { h: [84, 146], t: 30, L: { a: STAND, fz: 15, ko: 2 }, A: { u: 30, l: 165, hz: 5 } },
        ],
        props: [{ t: 'goblet', o: [2, 0] }],
      },
    },
    back_squat: {
      name: 'Barbell Back Squat', cat: 'Legs', eq: 'Barbell', level: 'Intermediate', main: true,
      primary: ['quads', 'glutes'], secondary: ['adductors', 'hamstrings', 'lower_back', 'abs'],
      steps: [
        'Set the bar in a rack at mid-chest height. Step under it so it rests on your upper back, not your neck.',
        'Grip the bar just outside your shoulders, lift it off and take 2–3 steps back.',
        'Feet shoulder-width apart, toes slightly out. Take a big breath and brace your stomach.',
        'Sit down and back until your hips are at or below knee height.',
        'Drive up through mid-foot, keeping chest and hips rising together. Breathe out at the top.',
      ],
      cues: ['Bar over mid-foot the whole rep', 'Spread the floor with your feet', 'Brace before every rep'],
      mistakes: ['Hips shooting up faster than the chest', 'Half reps', 'Losing the brace at the bottom'],
      safety: 'Always squat inside a rack with the safety pins set just below your bottom position.',
      alt: ['goblet_squat', 'leg_press', 'front_squat'],
      anim: {
        kf: [
          { h: [104, 99], t: 4, L: { a: STAND, fz: 15, ko: 2 }, A: { a: [102, 48], k: -1, hz: 27 } },
          { h: [78, 144], t: 40, L: { a: STAND, fz: 15, ko: 2 }, A: { a: [107, 101], k: -1, hz: 27 } },
        ],
        props: [{ t: 'bb', at: 'sh', o: [-5, -2] }],
        d: [1.4, 1.0],
      },
    },
    front_squat: {
      name: 'Barbell Front Squat', cat: 'Legs', eq: 'Barbell', level: 'Intermediate', main: true,
      primary: ['quads'], secondary: ['glutes', 'abs', 'traps', 'adductors'],
      steps: [
        'Set the bar at upper-chest height. Step in so it sits on the front of your shoulders, touching your throat.',
        'Use a clean grip (fingertips under the bar) or cross your arms. Drive the elbows high.',
        'Unrack, step back, feet shoulder-width apart.',
        'Squat straight down keeping your torso upright and elbows up.',
        'Stand up by driving elbows up and pushing the floor away.',
      ],
      cues: ['Elbows high the whole time', 'Stay tall like your back is against a wall', 'Knees travel forward freely'],
      mistakes: ['Elbows dropping so the bar rolls forward', 'Leaning forward', 'Gripping too tight with the hands'],
      alt: ['goblet_squat', 'back_squat'],
      anim: {
        kf: [
          { h: [106, 99], t: 2, L: { a: STAND, fz: 14, ko: 2 }, A: { u: 80, l: -109, hz: 19 } },
          { h: [90, 146], t: 18, L: { a: STAND, fz: 14, ko: 2 }, A: { u: 85, l: -105, hz: 19 } },
        ],
        props: [{ t: 'bb', at: 'wr' }],
        d: [1.4, 1.0],
      },
    },
    leg_press: {
      name: 'Leg Press', cat: 'Legs', eq: 'Machine', level: 'Beginner',
      primary: ['quads', 'glutes'], secondary: ['adductors', 'hamstrings'],
      steps: [
        'Sit with your back and hips flat against the pad.',
        'Place feet shoulder-width apart in the middle of the platform.',
        'Release the safety handles and lower the sled until your knees reach about 90° or a bit deeper.',
        'Stop before your lower back peels off the pad.',
        'Press through your whole foot to just short of locking the knees.',
      ],
      cues: ['Lower back glued to the pad', 'Knees follow the toes', 'Control the lowering for 2–3 seconds'],
      mistakes: ['Locking the knees hard at the top', 'Bouncing at the bottom', 'Lower back rounding off the seat'],
      alt: ['goblet_squat', 'back_squat'],
      anim: {
        kf: [
          { h: [82, 150], t: -55, L: { a: [140, 96], f: -135, fz: 12 }, A: { a: [88, 154], k: 1, hz: 24 } },
          { h: [82, 150], t: -55, L: { a: [114, 118], f: -135, fz: 12 }, A: { a: [88, 154], k: 1, hz: 24 } },
        ],
        props: [
          { t: 'slab', a: [100, 160], b: [200, 60], w: 4, z: [24, 28] },
          { t: 'slab', a: [100, 160], b: [200, 60], w: 4, z: [-28, -24] },
          { t: 'slab', a: [94, 163], b: [30, 121], w: 9, z: [-15, 15], c: 'pad' },
          { t: 'slab', a: [70, 169], b: [102, 164], w: 8, z: [-15, 15], c: 'pad' },
          { t: 'slab', a: [86, 172], b: [86, 186], w: 6, z: [-10, 10] },
          { t: 'sled', at: 'ank', o: [6, -6], a: 45, len: 42 },
        ],
      },
    },
    romanian_deadlift: {
      name: 'Romanian Deadlift', cat: 'Legs', eq: 'Barbell', level: 'Intermediate', main: true,
      primary: ['hamstrings', 'glutes'], secondary: ['lower_back', 'traps', 'forearms'],
      steps: [
        'Stand tall holding the bar at hip height, hands just outside your thighs.',
        'Unlock your knees slightly and keep them at that bend.',
        'Push your hips straight back, sliding the bar down your thighs.',
        'Lower until you feel a strong hamstring stretch, usually just below the knees.',
        'Drive the hips forward to stand tall. Squeeze your glutes at the top.',
      ],
      cues: ['Hips back, not down', 'Bar stays in contact with the legs', 'Long, neutral spine'],
      mistakes: ['Squatting the weight down', 'Rounding the back to reach lower', 'Bar drifting away from the body'],
      alt: ['db_rdl', 'leg_curl'],
      anim: {
        kf: [
          { h: [108, 99], t: 0, L: { a: STAND, fz: 10 }, A: { u: 0, l: 0, hz: 20 } },
          { h: [86, 104], t: 72, L: { a: STAND, fz: 10 }, A: { u: -20, l: -20, hz: 20 } },
        ],
        props: [{ t: 'bb', at: 'wr' }],
        d: [1.6, 1.1],
      },
    },
    db_rdl: {
      name: 'Dumbbell Romanian Deadlift', cat: 'Legs', eq: 'Dumbbell', level: 'Beginner',
      primary: ['hamstrings', 'glutes'], secondary: ['lower_back', 'forearms'],
      steps: [
        'Hold a dumbbell in each hand in front of your thighs.',
        'Soften your knees and keep them fixed.',
        'Hinge at the hips, pushing your butt back as the dumbbells slide down your legs.',
        'Stop when you feel a deep hamstring stretch while your back is still flat.',
        'Drive the hips forward to stand tall.',
      ],
      cues: ['Imagine closing a car door with your butt', 'Dumbbells close to the legs', 'Shoulders pulled back'],
      mistakes: ['Bending the knees more as you go down', 'Rounding the upper back', 'Looking up and craning the neck'],
      alt: ['romanian_deadlift', 'glute_bridge'],
      anim: {
        kf: [
          { h: [108, 99], t: 0, L: { a: STAND, fz: 10 }, A: { u: 0, l: 0, hz: 15 } },
          { h: [86, 104], t: 72, L: { a: STAND, fz: 10 }, A: { u: -20, l: -20, hz: 15 } },
        ],
        props: [{ t: 'db' }],
        d: [1.6, 1.1],
      },
    },
    deadlift: {
      name: 'Deadlift', cat: 'Legs', eq: 'Barbell', level: 'Intermediate', main: true,
      primary: ['glutes', 'hamstrings', 'lower_back'], secondary: ['quads', 'traps', 'forearms', 'lats'],
      steps: [
        'Stand with mid-foot under the bar, feet hip-width apart.',
        'Hinge down and grip the bar just outside your legs.',
        'Bring your shins to the bar, chest up, and pull the slack out of the bar (flex your lats).',
        'Push the floor away, keeping the bar against your legs until you stand tall.',
        'Lower by hinging the hips back first, then bending the knees once the bar passes them.',
      ],
      cues: ['Squeeze oranges in your armpits', 'Push the floor away', 'Hips and shoulders rise together'],
      mistakes: ['Jerking the bar off the floor', 'Rounding the lower back', 'Leaning back at lockout'],
      safety: 'Reset each rep from a dead stop. Form breaks down first under fatigue, so stop the set early if it does.',
      alt: ['romanian_deadlift', 'hip_thrust'],
      anim: {
        kf: [
          { h: [88, 138], t: 62, L: { a: STAND, fz: 10, ko: 1 }, A: { a: [117, 167], hz: 20 } },
          { h: [108, 99], t: 0, L: { a: STAND, fz: 10, ko: 1 }, A: { a: [109, 103], hz: 20 } },
        ],
        props: [{ t: 'bb', at: 'wr' }],
        d: [1.3, 1.3],
      },
    },
    hip_thrust: {
      name: 'Barbell Hip Thrust', cat: 'Legs', eq: 'Barbell', level: 'Beginner',
      primary: ['glutes'], secondary: ['hamstrings', 'quads', 'abs'],
      steps: [
        'Sit on the floor with your upper back against a bench and a padded bar over your hip crease.',
        'Plant feet hip-width apart so your shins are vertical at the top.',
        'Tuck your chin, brace, and drive through your heels to lift your hips.',
        'Finish with your torso parallel to the floor. Squeeze your glutes hard for 1 second.',
        'Lower under control until your hips are just above the floor.',
      ],
      cues: ['Ribs down, chin tucked', 'Push through the heels', 'Pause and squeeze at the top'],
      mistakes: ['Arching the lower back at the top', 'Feet too far forward (hamstrings take over)', 'Rushing the top squeeze'],
      alt: ['glute_bridge', 'db_rdl'],
      anim: {
        kf: [
          { h: [104, 175], t: -44, L: { a: [158, 182], fz: 13 }, A: { a: [106, 163], k: -1, hz: 28 } },
          { h: [120, 140], t: -88, L: { a: [158, 182], fz: 13 }, A: { a: [122, 128], k: -1, hz: 28 } },
        ],
        props: [
          { t: 'slab', a: [24, 150], b: [70, 150], w: 9, z: [-42, 42], c: 'pad' },
          { t: 'slab', a: [32, 155], b: [32, 186], w: 4, z: [-38, -34] },
          { t: 'slab', a: [32, 155], b: [32, 186], w: 4, z: [34, 38] },
          { t: 'slab', a: [62, 155], b: [62, 186], w: 4, z: [-38, -34] },
          { t: 'slab', a: [62, 155], b: [62, 186], w: 4, z: [34, 38] },
          { t: 'bb', at: 'hip', o: [2, -15] },
        ],
        hold: 0.6,
      },
    },
    glute_bridge: {
      name: 'Glute Bridge', cat: 'Legs', eq: 'Bodyweight', level: 'Beginner',
      primary: ['glutes'], secondary: ['hamstrings', 'abs'],
      steps: [
        'Lie on your back with knees bent and feet flat, hip-width apart.',
        'Arms by your sides, palms down.',
        'Press through your heels and lift your hips until knees, hips and shoulders form a line.',
        'Squeeze your glutes for 1–2 seconds.',
        'Lower slowly. Progress by placing a dumbbell or plate on your hips.',
      ],
      cues: ['Tilt the pelvis slightly under before lifting', 'Heels drive down', 'Do not arch the lower back'],
      mistakes: ['Pushing with the lower back instead of the glutes', 'Feet too close to the butt'],
      alt: ['hip_thrust'],
      anim: {
        kf: [
          { h: [114, 177], t: -92, L: { a: [150, 182], fz: 11 }, A: { u: 90, l: 90 } },
          { h: [116, 150], t: -117, L: { a: [150, 182], fz: 11 }, A: { u: 90, l: 90 } },
        ],
        hold: 0.6,
      },
    },
    reverse_lunge: {
      name: 'Dumbbell Reverse Lunge', cat: 'Legs', eq: 'Dumbbell', level: 'Beginner',
      primary: ['quads', 'glutes'], secondary: ['adductors', 'hamstrings', 'abs'],
      steps: [
        'Stand tall with a dumbbell in each hand at your sides.',
        'Step one foot back about two feet, landing on the ball of that foot.',
        'Lower until your back knee hovers just above the floor.',
        'Keep most of your weight in the front heel.',
        'Drive through the front foot to return to standing. Finish all reps on one side, then switch.',
      ],
      cues: ['Tall torso', 'Front knee stays over the mid-foot', 'Control the descent'],
      mistakes: ['Front knee caving in', 'Pushing off the back foot', 'Steps that are too short'],
      alt: ['bulgarian_split_squat', 'step_up'],
      anim: {
        kf: [
          { h: [108, 99], t: 2, L: { a: [118, 182], fz: 8 }, L2: { a: [108, 182], f: 90, fz: 8 }, A: hang },
          { h: [88, 142], t: 6, L: { a: [118, 182], fz: 8 }, L2: { a: [46, 178], f: 60, fz: 8 }, A: hang },
        ],
        props: [{ t: 'db', ax: 'n' }],
        d: [1.2, 1.0],
      },
    },
    bulgarian_split_squat: {
      name: 'Bulgarian Split Squat', cat: 'Legs', eq: 'Dumbbell', level: 'Intermediate',
      primary: ['quads', 'glutes'], secondary: ['adductors', 'hamstrings'],
      steps: [
        'Stand about two feet in front of a bench and place the top of your back foot on it.',
        'Hold dumbbells at your sides (or use bodyweight to start).',
        'Lower straight down until your front thigh is about parallel to the floor.',
        'Lean your torso slightly forward to bias the glutes.',
        'Drive through the front foot to stand. Do all reps, then switch legs.',
      ],
      cues: ['Front foot flat, weight in the heel', 'Back leg is just for balance', 'Go straight down, like an elevator'],
      mistakes: ['Front foot too close to the bench', 'Bouncing off the back knee', 'Front heel lifting'],
      alt: ['reverse_lunge', 'step_up'],
      anim: {
        kf: [
          { h: [108, 102], t: 6, L: { a: [132, 182], fz: 8 }, L2: { a: [56, 146], f: -90, fz: 7 }, A: hang },
          { h: [94, 140], t: 14, L: { a: [132, 182], fz: 8 }, L2: { a: [56, 146], f: -90, fz: 7 }, A: hang },
        ],
        props: [...benchFlat(20, 150, 50), { t: 'db', ax: 'n' }],
        d: [1.3, 1.0],
      },
    },
    step_up: {
      name: 'Dumbbell Step-Up', cat: 'Legs', eq: 'Dumbbell', level: 'Beginner',
      primary: ['quads', 'glutes'], secondary: ['hamstrings', 'calves'],
      steps: [
        'Stand facing a sturdy box or bench about knee height.',
        'Place your whole working foot on the box.',
        'Lean forward slightly and drive through that heel to stand on the box.',
        'Avoid pushing off the back foot. Let it trail up.',
        'Step down slowly with the trailing leg. Do all reps on one side, then switch.',
      ],
      cues: ['The top leg does all the work', 'Stand fully tall on top', 'Slow, controlled step down'],
      mistakes: ['Bouncing off the floor foot', 'Box too high (hips below knee at start)', 'Knee caving inward'],
      alt: ['reverse_lunge', 'bulgarian_split_squat'],
      anim: {
        vb: [0, -20, 240, 210],
        kf: [
          { h: [100, 104], t: 10, L: { a: [138, 152], f: 90, fz: 8 }, L2: { a: [96, 182], f: 90, fz: 8 }, A: hang },
          { h: [134, 70], t: 2, L: { a: [138, 152], f: 90, fz: 8 }, L2: { a: [124, 136], f: 110, fz: 8 }, A: hang },
        ],
        props: [{ t: 'slab', a: [118, 172], b: [182, 172], w: 28, z: [-26, 26], c: 'pad' }, { t: 'db', ax: 'n' }],
        d: [1.2, 1.2],
      },
    },
    leg_curl: {
      name: 'Lying Leg Curl', cat: 'Legs', eq: 'Machine', level: 'Beginner',
      primary: ['hamstrings'], secondary: ['calves'],
      steps: [
        'Lie face down with your knees just off the end of the pad and the roller just above your heels.',
        'Grip the handles and press your hips into the pad.',
        'Curl your heels toward your glutes as far as you can.',
        'Pause briefly, then lower slowly over 2–3 seconds.',
      ],
      cues: ['Hips stay down', 'Slow on the way down', 'Point the toes toward your shins'],
      mistakes: ['Hips lifting off the pad', 'Swinging the weight', 'Partial range'],
      alt: ['romanian_deadlift', 'db_rdl'],
      anim: {
        kf: [
          { h: [118, 135], t: 92, L: { u: -90, l: -90, fz: 8 }, A: { a: [196, 156], k: 1, hz: 15 } },
          { h: [118, 135], t: 92, L: { u: -88, l: -195, fz: 8 }, A: { a: [196, 156], k: 1, hz: 15 } },
        ],
        props: [
          { t: 'slab', a: [66, 149], b: [206, 149], w: 8, z: [-15, 15], c: 'pad' },
          { t: 'slab', a: [90, 153], b: [90, 186], w: 5, z: [-12, 12] },
          { t: 'slab', a: [186, 153], b: [186, 186], w: 5, z: [-12, 12] },
          { t: 'roll', at: 'ank', o: [0, -7], r: 5.5, half: 14 },
        ],
      },
    },
    leg_extension: {
      name: 'Leg Extension', cat: 'Legs', eq: 'Machine', level: 'Beginner',
      primary: ['quads'], secondary: [],
      steps: [
        'Sit with your back against the pad and knees in line with the machine pivot.',
        'The roller should sit on the front of your lower shins.',
        'Hold the handles and extend your knees until your legs are straight.',
        'Squeeze your quads for 1 second at the top.',
        'Lower slowly over 2–3 seconds.',
      ],
      cues: ['Squeeze at the top', 'Butt stays on the seat', 'Slow negatives'],
      mistakes: ['Kicking the weight up', 'Letting the stack slam', 'Seat set wrong (knee not on the pivot)'],
      alt: ['leg_press', 'goblet_squat'],
      anim: {
        kf: [
          { h: [100, 140], t: -10, L: { u: 90, l: 0, f: 90, fz: 8 }, A: { u: 20, l: 60, hz: 22 } },
          { h: [100, 140], t: -10, L: { u: 90, l: 82, f: 172, fz: 8 }, A: { u: 20, l: 60, hz: 22 } },
        ],
        props: [
          ...seat(64, 149, 82),
          { t: 'slab', a: [86, 150], b: [78, 90], w: 10, z: [-15, 15], c: 'pad' },
          { t: 'roll', at: 'ank', o: [5, -3], r: 5.5, half: 14 },
        ],
      },
    },
    calf_raise: {
      name: 'Standing Calf Raise', cat: 'Legs', eq: 'Dumbbell', level: 'Beginner',
      primary: ['calves'], secondary: [],
      steps: [
        'Stand with the balls of your feet on a step or plate, heels hanging off. Hold a dumbbell or a support.',
        'Lower your heels as far as you comfortably can for a full stretch.',
        'Rise up onto your toes as high as possible.',
        'Pause for 1–2 seconds at the top, then lower slowly.',
      ],
      cues: ['Full stretch at the bottom', 'Pause at the top', 'Knees straight but not locked'],
      mistakes: ['Bouncing quickly', 'Short range of motion', 'Rolling onto the outer edge of the foot'],
      alt: [],
      anim: {
        kf: [
          { h: [113, 100], t: 0, L: { a: [115, 183.5], f: 101, fz: 9 }, A: hang },
          { h: [118, 89], t: 0, L: { a: [120, 172], f: 39, fz: 9 }, A: hang },
        ],
        props: [{ t: 'db', ax: 'n' }],
        hold: 0.6, d: 0.9,
      },
    },

    // ---------------- PUSH ----------------
    bench_press: {
      name: 'Barbell Bench Press', cat: 'Push', eq: 'Barbell', level: 'Intermediate', main: true,
      primary: ['chest'], secondary: ['front_delts', 'triceps'],
      steps: [
        'Lie on the bench with your eyes under the bar and feet flat on the floor.',
        'Grip slightly wider than shoulder-width. Squeeze your shoulder blades together and down.',
        'Unrack and hold the bar over your shoulders with arms straight.',
        'Lower it under control to your mid-chest, elbows about 45–60° from your body.',
        'Press back up and slightly back toward the rack, finishing over your shoulders.',
      ],
      cues: ['Shoulder blades pinned back', 'Touch the same spot every rep', 'Feet drive into the floor'],
      mistakes: ['Elbows flared to 90°', 'Bouncing the bar off the chest', 'Butt lifting off the bench'],
      safety: 'Use a spotter or set the safety arms just below chest height.',
      alt: ['db_bench_press', 'push_up'],
      anim: {
        kf: [
          { h: [126, 131], t: -90, L: { a: [152, 182], fz: 20, ko: 4 }, A: { a: [80, 76], k: 1, hz: 26 } },
          { h: [126, 131], t: -90, L: { a: [152, 182], fz: 20, ko: 4 }, A: { a: [86, 116], k: 1, hz: 26 } },
        ],
        props: [
          { t: 'slab', a: [60, 141], b: [60, 60], w: 5, z: [-32, -27] },
          { t: 'slab', a: [60, 141], b: [60, 60], w: 5, z: [27, 32] },
          ...benchFlat(38, 141, 116),
          { t: 'bb', at: 'wr' },
        ],
        d: [1.4, 1.0],
      },
    },
    db_bench_press: {
      name: 'Dumbbell Bench Press', cat: 'Push', eq: 'Dumbbell', level: 'Beginner',
      primary: ['chest'], secondary: ['front_delts', 'triceps'],
      steps: [
        'Sit on a flat bench with dumbbells on your thighs. Lie back, bringing them to your chest.',
        'Press them up over your chest with palms facing your feet.',
        'Lower them to the sides of your chest, elbows about 45° from your body.',
        'Get a good stretch, then press up and slightly together.',
      ],
      cues: ['Shoulder blades back and down', 'Wrists stacked over elbows', 'Control the bottom'],
      mistakes: ['Clanking dumbbells together at the top', 'Elbows flared wide', 'Short range of motion'],
      alt: ['bench_press', 'push_up'],
      anim: {
        kf: [
          { h: [126, 131], t: -90, L: { a: [152, 182], fz: 20, ko: 4 }, A: { a: [80, 76], k: 1, hz: 20 } },
          { h: [126, 131], t: -90, L: { a: [152, 182], fz: 20, ko: 4 }, A: { a: [86, 120], k: 1, hz: 24 } },
        ],
        props: [...benchFlat(38, 141, 116), { t: 'db' }],
        d: [1.4, 1.0],
      },
    },
    incline_db_press: {
      name: 'Incline Dumbbell Press', cat: 'Push', eq: 'Dumbbell', level: 'Beginner',
      primary: ['chest', 'front_delts'], secondary: ['triceps'],
      steps: [
        'Set the bench to 30–45°. Sit back with dumbbells resting on your thighs.',
        'Kick them up one at a time as you lie back. Press them up over your upper chest.',
        'Lower to the sides of your upper chest with elbows slightly tucked.',
        'Press up until your arms are straight above your shoulders.',
      ],
      cues: ['Chest up, shoulder blades pinned', 'Press in a slight arc', 'Slow lowering, 2 seconds'],
      mistakes: ['Bench angle too steep (becomes a shoulder press)', 'Lower back arching off the pad'],
      alt: ['db_bench_press', 'push_up'],
      anim: {
        kf: [
          { h: [124, 141], t: -55, L: { a: [160, 182], fz: 18, ko: 3 }, A: { a: [84, 56], k: 1, hz: 19 } },
          { h: [124, 141], t: -55, L: { a: [160, 182], fz: 18, ko: 3 }, A: { a: [92, 102], k: 1, hz: 24 } },
        ],
        props: [
          { t: 'slab', a: [122, 151], b: [62, 111], w: 9, z: [-14, 14], c: 'pad' },
          { t: 'slab', a: [112, 154], b: [150, 154], w: 8, z: [-14, 14], c: 'pad' },
          { t: 'slab', a: [128, 158], b: [128, 186], w: 5, z: [-10, 10] },
          { t: 'slab', a: [84, 134], b: [84, 186], w: 5, z: [-6, 6] },
          { t: 'db' },
        ],
        d: [1.4, 1.0],
      },
    },
    push_up: {
      name: 'Push-Up', cat: 'Push', eq: 'Bodyweight', level: 'Beginner',
      primary: ['chest'], secondary: ['triceps', 'front_delts', 'abs'],
      steps: [
        'Place hands slightly wider than shoulder-width, fingers forward.',
        'Step back into a plank. Your body should form one straight line from head to heels.',
        'Lower your chest to just above the floor, elbows about 45° from your body.',
        'Push the floor away until your arms are straight.',
        'Too hard? Put your hands on a bench (incline push-up) and lower the bench over time.',
      ],
      cues: ['Squeeze glutes and brace your stomach', 'Chest leads, not the chin', 'Elbows angled back like an arrow'],
      mistakes: ['Hips sagging', 'Half reps', 'Elbows flaring straight out'],
      alt: ['db_bench_press', 'bench_press'],
      anim: {
        kf: [
          { h: [101, 144.2], t: 70.7, L: { a: [21.7, 172], f: 10, fz: 7 }, A: { a: [150, 182], k: 1, hz: 23 } },
          { h: [105.5, 165.8], t: 85.8, L: { a: [21.7, 172], f: 10, fz: 7 }, A: { a: [150, 182], k: 1, hz: 23 } },
        ],
        d: [1.1, 0.9],
      },
    },
    overhead_press: {
      name: 'Standing Overhead Press', cat: 'Push', eq: 'Barbell', level: 'Intermediate', main: true,
      primary: ['front_delts', 'side_delts'], secondary: ['triceps', 'traps', 'abs'],
      steps: [
        'Hold the bar on the front of your shoulders, hands just outside shoulder-width, elbows slightly in front of the bar.',
        'Feet hip-width apart. Squeeze your glutes and brace your stomach.',
        'Press the bar straight up, moving your head back slightly so the bar clears your chin.',
        'Once it passes your forehead, push your head through so the bar finishes over your mid-foot.',
        'Lower under control back to your shoulders.',
      ],
      cues: ['Glutes tight, ribs down', 'Bar path is a straight vertical line', 'Head through at the top'],
      mistakes: ['Leaning back excessively', 'Pressing the bar out in front', 'Using the legs (that is a push press)'],
      alt: ['db_shoulder_press'],
      anim: {
        vb: [0, -30, 240, 220],
        kf: [
          { h: [108, 99], t: -2, L: { a: STAND, fz: 11 }, A: { a: [121, 44], k: 1, hz: 21 } },
          { h: [108, 99], t: 0, L: { a: STAND, fz: 11 }, A: { a: [110, -8], k: 1, hz: 21 } },
        ],
        props: [{ t: 'bb', at: 'wr' }],
        d: [1.0, 1.3],
      },
    },
    db_shoulder_press: {
      name: 'Seated Dumbbell Shoulder Press', cat: 'Push', eq: 'Dumbbell', level: 'Beginner',
      primary: ['front_delts', 'side_delts'], secondary: ['triceps', 'traps'],
      steps: [
        'Set a bench upright. Sit with your back flat against it.',
        'Bring the dumbbells to shoulder height, palms forward, elbows slightly in front of your body.',
        'Press up until your arms are straight overhead.',
        'Lower slowly until the dumbbells are at ear to shoulder level.',
      ],
      cues: ['Back stays on the pad', 'Press up and slightly in', 'Do not shrug'],
      mistakes: ['Arching the lower back off the pad', 'Short reps', 'Elbows flared directly to the sides'],
      alt: ['overhead_press'],
      anim: {
        vb: [0, -20, 240, 210],
        kf: [
          { h: [100, 140], t: 0, L: { u: 90, l: 0, fz: 15 }, A: { a: [104, 34], k: 1, hz: 15 } },
          { h: [100, 140], t: 0, L: { u: 90, l: 0, fz: 15 }, A: { a: [110, 84], k: 1, hz: 25 } },
        ],
        props: [...seat(70, 149, 64), { t: 'slab', a: [88, 150], b: [88, 80], w: 9, z: [-14, 14], c: 'pad' }, { t: 'db' }],
        d: [1.3, 1.0],
      },
    },
    lateral_raise: {
      name: 'Dumbbell Lateral Raise', cat: 'Push', eq: 'Dumbbell', level: 'Beginner',
      primary: ['side_delts'], secondary: ['traps', 'front_delts'],
      steps: [
        'Stand tall holding light dumbbells at your sides, elbows slightly bent.',
        'Lean forward a few degrees.',
        'Raise your arms out to the sides until your hands reach shoulder height.',
        'Lead with the elbows, as if pouring water out of a jug.',
        'Lower slowly over 2–3 seconds.',
      ],
      cues: ['Elbows slightly higher than the wrists', 'Shoulders stay down, no shrugging', 'Light weight, strict form'],
      mistakes: ['Swinging with the body', 'Raising above shoulder height with a shrug', 'Going too heavy'],
      alt: [],
      anim: {
        cam: { yaw: 78 },
        kf: [
          { h: [108, 99], t: 4, L: { a: STAND, fz: 10 }, A: { u: 4, l: 8, ab: 6, hz: 19 } },
          { h: [108, 99], t: 4, L: { a: STAND, fz: 10 }, A: { u: 4, l: 10, ab: 84, hz: 19 } },
        ],
        props: [{ t: 'db', ax: 'n' }],
        d: [1.0, 1.5],
      },
    },
    triceps_pushdown: {
      name: 'Cable Triceps Pushdown', cat: 'Push', eq: 'Cable', level: 'Beginner',
      primary: ['triceps'], secondary: ['forearms'],
      steps: [
        'Attach a rope or straight bar to a high pulley.',
        'Stand close, lean forward slightly and pin your elbows to your sides.',
        'Push the handle down until your arms are fully straight.',
        'Squeeze your triceps, then let your forearms come back up to about chest level.',
      ],
      cues: ['Elbows glued to your ribs', 'Only the forearms move', 'Full lockout every rep'],
      mistakes: ['Elbows drifting forward', 'Using bodyweight to push', 'Short range at the top'],
      alt: [],
      anim: {
        vb: [0, -20, 240, 210],
        kf: [
          { h: [106, 99], t: 10, L: { a: STAND, fz: 10 }, A: { u: 8, l: 150, hz: 7 } },
          { h: [106, 99], t: 10, L: { a: STAND, fz: 10 }, A: { u: 8, l: 5, hz: 9 } },
        ],
        props: [
          { t: 'slab', a: [160, -14], b: [160, 186], w: 12, z: [-15, 15] },
          { t: 'cable', from: [152, -2, 0], handle: 'rope' },
        ],
        d: [0.9, 1.3],
      },
    },

    // ---------------- PULL ----------------
    lat_pulldown: {
      name: 'Lat Pulldown', cat: 'Pull', eq: 'Cable', level: 'Beginner',
      primary: ['lats'], secondary: ['biceps', 'rear_delts', 'traps', 'forearms'],
      steps: [
        'Adjust the thigh pad so your legs are locked in snugly.',
        'Grip the bar slightly wider than shoulder-width, palms facing away.',
        'Lean back slightly, chest up.',
        'Pull the bar to your upper chest by driving your elbows down toward your back pockets.',
        'Control the bar back up to a full stretch overhead.',
      ],
      cues: ['Elbows to the back pockets', 'Chest meets the bar', 'Full stretch at the top'],
      mistakes: ['Leaning way back and swinging', 'Pulling behind the neck', 'Shrugging the shoulders up'],
      alt: ['pull_up', 'seated_cable_row'],
      anim: {
        vb: [0, -30, 240, 220],
        kf: [
          { h: [100, 140], t: -8, L: { u: 90, l: 0, fz: 10 }, A: { a: [100, 32], k: 1, hz: 36 } },
          { h: [100, 140], t: -16, L: { u: 90, l: 0, fz: 10 }, A: { a: [100, 92], k: 1, hz: 34 } },
        ],
        props: [
          { t: 'slab', a: [25, -26], b: [25, 186], w: 10, z: [-14, 14] },
          { t: 'slab', a: [25, -24], b: [110, -24], w: 5, z: [-5, 5] },
          ...seat(70, 149, 64),
          { t: 'roll', at: [137, 127], r: 5, half: 16 },
          { t: 'cable', from: [104, -20, 0] },
        ],
        d: [1.0, 1.4],
      },
    },
    seated_cable_row: {
      name: 'Seated Cable Row', cat: 'Pull', eq: 'Cable', level: 'Beginner',
      primary: ['lats', 'traps'], secondary: ['rear_delts', 'biceps', 'lower_back'],
      steps: [
        'Sit with your feet on the platform and knees slightly bent. Grab the handle.',
        'Sit tall with arms extended, letting your shoulders reach forward slightly.',
        'Pull the handle to your belly button, driving the elbows back and squeezing your shoulder blades.',
        'Pause for 1 second, then return slowly to a full stretch.',
      ],
      cues: ['Chest up, tall spine', 'Squeeze the shoulder blades together', 'Do not rock with the lower back'],
      mistakes: ['Big torso swing', 'Shrugging', 'Rounding forward at the stretch'],
      alt: ['one_arm_db_row', 'barbell_row'],
      anim: {
        kf: [
          { h: [90, 158], t: 18, L: { a: [166, 168], fz: 10 }, A: { a: [160, 130], hz: 6 } },
          { h: [90, 158], t: -6, L: { a: [166, 168], fz: 10 }, A: { a: [108, 134], k: 1, hz: 7 } },
        ],
        props: [
          { t: 'slab', a: [206, 96], b: [206, 186], w: 12, z: [-15, 15] },
          { t: 'slab', a: [176, 144], b: [176, 186], w: 6, z: [-18, 18] },
          ...seat(44, 167, 84),
          { t: 'cable', from: [198, 130, 0] },
        ],
        d: [1.0, 1.4],
      },
    },
    one_arm_db_row: {
      name: 'One-Arm Dumbbell Row', cat: 'Pull', eq: 'Dumbbell', level: 'Beginner',
      primary: ['lats'], secondary: ['traps', 'rear_delts', 'biceps'],
      steps: [
        'Put one knee and the same-side hand on a flat bench. Plant the other foot on the floor.',
        'Your back should be flat and roughly parallel to the floor.',
        'Hold the dumbbell with your arm hanging straight.',
        'Row it toward your hip, keeping your elbow close to your body.',
        'Lower until your arm is fully straight. Do all reps on one side, then switch.',
      ],
      cues: ['Pull the elbow to the hip, not the hand to the shoulder', 'Flat back', 'Do not twist your torso'],
      mistakes: ['Rotating the torso to lift', 'Shrugging the shoulder up', 'Short reps'],
      alt: ['seated_cable_row', 'barbell_row'],
      anim: {
        kf: [
          { h: [95, 112], t: 80, L: { a: [102, 182], fz: 13 }, L2: { u: 6, l: -90, f: -90, fz: 8 }, A: { u: 0, l: 0 }, A2: { a: [150, 158], hz: 13 } },
          { h: [95, 112], t: 80, L: { a: [102, 182], fz: 13 }, L2: { u: 6, l: -90, f: -90, fz: 8 }, A: { u: -75, l: 2 }, A2: { a: [150, 158], hz: 13 } },
        ],
        props: [...benchFlat(48, 160, 122), { t: 'db', one: true, ax: 'n' }],
        d: [1.0, 1.3],
      },
    },
    barbell_row: {
      name: 'Barbell Bent-Over Row', cat: 'Pull', eq: 'Barbell', level: 'Intermediate', main: true,
      primary: ['lats', 'traps'], secondary: ['rear_delts', 'biceps', 'lower_back', 'hamstrings'],
      steps: [
        'Hold the bar with an overhand grip just outside your legs.',
        'Hinge at the hips until your torso is about 45° or lower, knees soft, back flat.',
        'Row the bar to your lower ribs, driving your elbows back.',
        'Lower under control until your arms are straight, without letting your back round.',
      ],
      cues: ['Brace like you are about to be punched', 'Elbows back at about 45°', 'Torso angle stays fixed'],
      mistakes: ['Standing up as you row', 'Jerking the weight', 'Rounding the lower back'],
      alt: ['one_arm_db_row', 'seated_cable_row'],
      anim: {
        kf: [
          { h: [86, 104], t: 68, L: { a: STAND, fz: 11 }, A: { u: -18, l: -18, hz: 21 } },
          { h: [86, 104], t: 68, L: { a: STAND, fz: 11 }, A: { u: -80, l: -15, hz: 21 } },
        ],
        props: [{ t: 'bb', at: 'wr' }],
        d: [0.9, 1.3],
      },
    },
    pull_up: {
      name: 'Pull-Up (Assisted)', cat: 'Pull', eq: 'Bodyweight', level: 'Intermediate',
      primary: ['lats'], secondary: ['biceps', 'rear_delts', 'traps', 'forearms', 'abs'],
      steps: [
        'Grab the bar slightly wider than your shoulders, palms facing away.',
        'Use the assisted pull-up machine or a band if you cannot yet do 5 clean reps.',
        'Start from a dead hang, then pull your shoulder blades down and back.',
        'Pull until your chin clears the bar, driving your elbows toward your ribs.',
        'Lower all the way down under control.',
      ],
      cues: ['Chest to the bar', 'No kipping or swinging', 'Full hang at the bottom'],
      mistakes: ['Half reps', 'Craning the chin over the bar', 'Swinging the legs'],
      alt: ['lat_pulldown'],
      anim: {
        vb: [0, -30, 240, 220],
        kf: [
          { h: [115, 130], t: -3, L: { u: 15, l: -100, fz: 7 }, A: { a: [118, 24], hz: 30 } },
          { h: [108, 86], t: -3, L: { u: 15, l: -100, fz: 7 }, A: { a: [118, 24], k: 1, hz: 30 } },
        ],
        props: [
          { t: 'slab', a: [196, 14], b: [196, 186], w: 6, z: [-68, -62] },
          { t: 'slab', a: [196, 14], b: [196, 186], w: 6, z: [62, 68] },
          { t: 'slab', a: [199, 17], b: [115, 17], w: 5, z: [-68, -62] },
          { t: 'slab', a: [199, 17], b: [115, 17], w: 5, z: [62, 68] },
          { t: 'barz', at: [118, 23], z: [-65, 65], r: 2.4 },
        ],
        d: [1.1, 1.5],
      },
    },
    face_pull: {
      name: 'Cable Face Pull', cat: 'Pull', eq: 'Cable', level: 'Beginner',
      primary: ['rear_delts'], secondary: ['traps', 'side_delts'],
      steps: [
        'Set a rope attachment at upper-chest to face height.',
        'Grab the rope with palms facing each other (thumbs toward you) and step back.',
        'Pull the rope toward your face, splitting the ends apart. Your hands finish beside your ears.',
        'Elbows stay high and out. Rotate your hands back at the end.',
        'Return slowly.',
      ],
      cues: ['Show your biceps (double-biceps pose)', 'Elbows high', 'Slow and controlled'],
      mistakes: ['Pulling with the lower back', 'Elbows dropping', 'Going too heavy'],
      alt: [],
      anim: {
        vb: [0, -10, 240, 210],
        kf: [
          { h: [104, 99], t: -4, L: { a: [110, 182], fz: 11 }, A: { a: [156, 48], k: -1, hz: 6 } },
          { h: [104, 99], t: -6, L: { a: [110, 182], fz: 11 }, A: { a: [112, 30], k: -1, hz: 15, ab: 20 } },
        ],
        props: [
          { t: 'slab', a: [210, -6], b: [210, 186], w: 12, z: [-15, 15] },
          { t: 'cable', from: [202, 42, 0], handle: 'rope' },
        ],
        hold: 0.5,
      },
    },
    db_curl: {
      name: 'Dumbbell Biceps Curl', cat: 'Pull', eq: 'Dumbbell', level: 'Beginner',
      primary: ['biceps'], secondary: ['forearms'],
      steps: [
        'Stand tall with dumbbells at your sides, palms facing forward.',
        'Keep your elbows pinned beside your torso.',
        'Curl the weights up until your forearms are vertical.',
        'Squeeze, then lower slowly to a full arm extension.',
      ],
      cues: ['Elbows stay still', 'No hip swing', '3-second lowering'],
      mistakes: ['Swinging the body', 'Elbows drifting forward', 'Cutting the bottom range short'],
      alt: ['hammer_curl'],
      anim: {
        kf: [
          { h: [108, 99], t: 0, L: { a: STAND, fz: 10 }, A: { u: 0, l: 0, hz: 19 } },
          { h: [108, 99], t: 0, L: { a: STAND, fz: 10 }, A: { u: 6, l: 152, hz: 18 } },
        ],
        props: [{ t: 'db' }],
        d: [1.0, 1.5],
      },
    },
    hammer_curl: {
      name: 'Hammer Curl', cat: 'Pull', eq: 'Dumbbell', level: 'Beginner',
      primary: ['biceps', 'forearms'], secondary: [],
      steps: [
        'Hold dumbbells at your sides with palms facing each other (neutral grip).',
        'Keep elbows pinned to your sides.',
        'Curl up while keeping the neutral grip, like a hammer.',
        'Lower slowly.',
      ],
      cues: ['Thumbs up the whole time', 'Elbows still', 'Control the lowering'],
      mistakes: ['Swinging', 'Rushing the lowering'],
      alt: ['db_curl'],
      anim: {
        kf: [
          { h: [108, 99], t: 0, L: { a: STAND, fz: 10 }, A: { u: 0, l: 0, hz: 19 } },
          { h: [108, 99], t: 0, L: { a: STAND, fz: 10 }, A: { u: 6, l: 152, hz: 18 } },
        ],
        props: [{ t: 'db', ax: 'n' }],
        d: [1.0, 1.5],
      },
    },

    // ---------------- CORE & CARRY ----------------
    plank: {
      name: 'Forearm Plank', cat: 'Core', eq: 'Bodyweight', level: 'Beginner', timed: true,
      primary: ['abs'], secondary: ['obliques', 'front_delts', 'glutes'],
      steps: [
        'Place forearms on the floor, elbows under your shoulders.',
        'Step your feet back so your body forms a straight line.',
        'Squeeze your glutes, brace your stomach and push the floor away.',
        'Breathe steadily and hold for the prescribed time.',
      ],
      cues: ['Squeeze glutes and quads', 'Tuck the ribs down', 'Neck long, eyes to the floor'],
      mistakes: ['Hips sagging', 'Butt piked up high', 'Holding your breath'],
      alt: ['dead_bug'],
      anim: {
        kf: [
          { h: [98.7, 163], t: 80.8, L: { a: [15.6, 176], f: 10, fz: 7 }, A: { u: 0, l: 90, hz: 9 } },
          { h: [98.7, 161.4], t: 80, L: { a: [15.6, 176], f: 10, fz: 7 }, A: { u: 0, l: 90, hz: 9 } },
        ],
        d: 1.6, hold: 0.2,
      },
    },
    dead_bug: {
      name: 'Dead Bug', cat: 'Core', eq: 'Bodyweight', level: 'Beginner',
      primary: ['abs'], secondary: ['obliques'],
      steps: [
        'Lie on your back. Raise your arms straight up and your knees to 90° over your hips.',
        'Press your lower back flat into the floor.',
        'Slowly extend one arm overhead and the opposite leg out straight, keeping your back flat.',
        'Return, then switch sides. Each side counts as one rep.',
      ],
      cues: ['Lower back stays glued to the floor', 'Exhale as you extend', 'Move slowly'],
      mistakes: ['Lower back arching off the floor', 'Moving too fast'],
      alt: ['plank'],
      anim: {
        kf: [
          { h: [122, 176], t: -90, L: { u: 180, l: 90 }, L2: { u: 180, l: 90 }, A: { u: 180, l: 180 }, A2: { u: 180, l: 180 } },
          { h: [122, 176], t: -90, L: { u: 180, l: 90 }, L2: { u: 95, l: 95 }, A: { u: 262, l: 264 }, A2: { u: 180, l: 180 } },
        ],
        d: 1.4,
      },
    },
    pallof_press: {
      name: 'Pallof Press', cat: 'Core', eq: 'Cable', level: 'Beginner',
      primary: ['obliques', 'abs'], secondary: ['glutes'],
      steps: [
        'Set a cable handle at chest height. Stand side-on to the machine.',
        'Hold the handle at your chest with both hands and step away until there is tension.',
        'Stand with feet hip-width, knees soft, and brace.',
        'Press the handle straight out in front of you. Resist being twisted toward the machine.',
        'Hold for 2 seconds, then bring it back to your chest. Do all reps, then switch sides.',
      ],
      cues: ['Hips and shoulders stay square', 'Arms press straight forward', 'Breathe out as you press'],
      mistakes: ['Rotating toward the cable', 'Leaning away', 'Standing too close (no tension)'],
      alt: ['dead_bug', 'plank'],
      anim: {
        cam: { yaw: 55 },
        kf: [
          { h: [104, 103], t: 2, L: { a: [116, 182], fz: 13, ko: 2 }, A: { a: [124, 62], k: 1, hz: 3 } },
          { h: [104, 103], t: 2, L: { a: [116, 182], fz: 13, ko: 2 }, A: { a: [160, 60], k: 1, hz: 3 } },
        ],
        props: [
          { t: 'slab', a: [124, 10], b: [124, 186], w: 12, z: [-96, -84] },
          { t: 'cable', from: [124, 62, -82] },
        ],
        hold: 0.9, d: 1.0,
      },
    },
    hanging_knee_raise: {
      name: 'Hanging Knee Raise', cat: 'Core', eq: 'Bodyweight', level: 'Beginner',
      primary: ['abs'], secondary: ['obliques', 'forearms', 'lats'],
      steps: [
        'Hang from a pull-up bar with an overhand grip, or use a captain\'s chair with elbow pads.',
        'Brace and stop any swing.',
        'Lift your knees toward your chest, curling your pelvis up at the top.',
        'Lower slowly without swinging.',
      ],
      cues: ['Curl the pelvis, do not just lift the legs', 'Control the lowering', 'No swinging'],
      mistakes: ['Using momentum', 'Only lifting to hip height'],
      alt: ['dead_bug'],
      anim: {
        vb: [0, -30, 240, 220],
        kf: [
          { h: [112, 97], t: 0, L: { u: 0, l: 0, f: 40, fz: 7 }, A: { a: [112, -10], hz: 24 } },
          { h: [116, 92], t: -10, L: { u: 105, l: 5, f: 60, fz: 7 }, A: { a: [112, -10], hz: 24 } },
        ],
        props: [
          { t: 'slab', a: [196, -20], b: [196, 186], w: 6, z: [-68, -62] },
          { t: 'slab', a: [196, -20], b: [196, 186], w: 6, z: [62, 68] },
          { t: 'slab', a: [199, -17], b: [109, -17], w: 5, z: [-68, -62] },
          { t: 'slab', a: [199, -17], b: [109, -17], w: 5, z: [62, 68] },
          { t: 'barz', at: [112, -11], z: [-65, 65], r: 2.4 },
        ],
        d: [1.0, 1.4],
      },
    },
    farmers_carry: {
      name: "Farmer's Carry", cat: 'Core', eq: 'Dumbbell', level: 'Beginner', timed: true,
      primary: ['forearms', 'traps'], secondary: ['abs', 'obliques', 'glutes', 'quads'],
      steps: [
        'Deadlift a heavy dumbbell or kettlebell in each hand.',
        'Stand tall: shoulders back and down, stomach braced.',
        'Walk with short, quick steps for the prescribed time or distance.',
        'Set the weights down with a flat back.',
      ],
      cues: ['Stand tall like a soldier', 'Crush the handles', 'Do not let the weights swing'],
      mistakes: ['Leaning to one side', 'Shrugging the shoulders up', 'Long, sloppy strides'],
      alt: [],
      anim: {
        kf: [
          { h: [110, 99], t: 2, L: { u: 22, l: 4, f: 90, fz: 8 }, L2: { u: -14, l: -30, f: 70, fz: 8 }, A: { u: -3, l: 0, hz: 21 }, A2: { u: 3, l: 0, hz: 21 } },
          { h: [110, 99], t: 2, L: { u: -14, l: -30, f: 70, fz: 8 }, L2: { u: 22, l: 4, f: 90, fz: 8 }, A: { u: 3, l: 0, hz: 21 }, A2: { u: -3, l: 0, hz: 21 } },
        ],
        props: [{ t: 'db', ax: 'n' }],
        d: 0.55, hold: 0.05,
      },
    },
  };

  for (const id in E) E[id].id = id;
  window.EXERCISES = E;

  window.MUSCLE_NAMES = {
    chest: 'Chest', front_delts: 'Front Delts', side_delts: 'Side Delts', rear_delts: 'Rear Delts',
    biceps: 'Biceps', triceps: 'Triceps', forearms: 'Forearms', abs: 'Abs', obliques: 'Obliques',
    traps: 'Traps / Upper Back', lats: 'Lats', lower_back: 'Lower Back', glutes: 'Glutes',
    quads: 'Quads', hamstrings: 'Hamstrings', adductors: 'Adductors', calves: 'Calves',
  };
})();
