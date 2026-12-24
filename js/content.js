// Everything the app can suggest. Add your own entries here.
//
// Shapes sit on a 1000 x 600 sheet:
//   'e cx cy rx ry angle'  an ellipse (ry defaults to rx, angle to 0)
//   's cx cy r turns'      a spiral
//   'M...'                 any SVG path made of a single stroke

const CONTENT = {
  kinds: [
    { id: 'any', label: 'Anything' },
    { id: 'animal', label: 'Animals' },
    { id: 'thing', label: 'Things' },
    { id: 'plant', label: 'Plants' },
    { id: 'place', label: 'Places' },
    { id: 'person', label: 'People' },
  ],

  ideas: [
    // Animals
    { id: 'snail', kind: 'animal', what: 'a snail', start: 'One spiral for the shell, then a long flat foot under it.',
      shapes: ['s 540 270 150 2.5', 'M250 350 Q270 430 380 430 L790 440', 'M250 350 L215 270', 'M280 345 L275 260'] },
    { id: 'cat', kind: 'animal', what: 'a sleeping cat', start: 'A big loaf, a small round head tucked against it, one curve for the tail.',
      shapes: ['e 530 320 230 135', 'e 340 370 90 78', 'M745 370 Q700 500 430 470'] },
    { id: 'owl', kind: 'animal', what: 'an owl', start: 'One tall egg. Then two circles that nearly touch, high up inside it.',
      shapes: ['e 500 320 135 200', 'e 445 230 48', 'e 555 230 48'] },
    { id: 'whale', kind: 'animal', what: 'a whale', start: 'A long teardrop, fat at the front. The tail comes last.',
      shapes: ['M200 330 Q230 180 470 190 Q660 205 800 320 Q600 430 400 430 Q220 430 200 330 Z', 'M800 320 Q840 230 910 215', 'M800 320 Q870 335 915 390'] },
    { id: 'frog', kind: 'animal', what: 'a frog', start: 'A squashed oval, with two circles sitting on its top edge.',
      shapes: ['e 500 350 210 120', 'e 410 235 52', 'e 590 235 52'] },
    { id: 'bird', kind: 'animal', what: 'a small bird on a wire', start: 'Draw the wire first, then a tilted egg resting on it.',
      shapes: ['M120 400 Q500 440 880 400', 'e 480 320 130 88 -20', 'e 590 225 56', 'M370 365 L250 440'] },
    { id: 'tortoise', kind: 'animal', what: 'a tortoise', start: 'A dome with a flat bottom. Everything else pokes out from under it.',
      shapes: ['M290 390 Q310 180 500 180 Q690 180 710 390 Z', 'e 775 345 58 42 -15', 'e 385 420 48 36', 'e 615 420 48 36'] },
    { id: 'fish', kind: 'animal', what: 'a round fish', start: 'One fat oval and one triangle, just touching.',
      shapes: ['e 440 300 210 135', 'M640 300 L800 195 L765 300 L800 405 Z', 'e 320 265 24'] },

    // Things
    { id: 'teapot', kind: 'thing', what: 'a teapot', start: 'A round belly, then a thin ellipse for the lid.',
      shapes: ['e 500 340 175 135', 'e 500 212 85 22', 'M655 380 Q750 350 775 225', 'e 305 325 68 82'] },
    { id: 'mug', kind: 'thing', what: 'your favourite mug', start: 'The rim first, as one ellipse. Drop the sides down from its widest points.',
      shapes: ['e 480 180 130 38', 'M350 180 L365 430', 'M610 180 L595 430', 'M365 430 Q480 485 595 430', 'e 650 300 58 78'] },
    { id: 'boot', kind: 'thing', what: 'an old boot', start: 'A tall box joined to a long low wedge.',
      shapes: ['M390 120 L560 120 L565 320', 'M565 320 Q760 335 765 440', 'M765 440 L385 440 L390 120', 'M375 475 L775 475'] },
    { id: 'key', kind: 'thing', what: 'an old key', start: 'A ring, a long straight shaft, then the teeth.',
      shapes: ['e 290 300 105', 'e 290 300 62', 'M395 300 L780 300', 'M680 300 L680 380 L750 380 L750 300'] },
    { id: 'lamp', kind: 'thing', what: 'a desk lamp', start: 'Two straight arms with a bend between them. Then the shade.',
      shapes: ['e 420 490 120 28', 'M420 490 L340 300', 'M340 300 L560 150', 'M530 105 L700 190 L590 285 Z'] },
    { id: 'umbrella', kind: 'thing', what: 'an open umbrella', start: 'One wide arch. The handle drops straight from its middle.',
      shapes: ['M240 320 Q500 30 760 320', 'M240 320 Q500 260 760 320', 'M500 175 L500 490 Q500 550 440 530'] },
    { id: 'backpack', kind: 'thing', what: 'a stuffed backpack', start: 'A box with soft corners, then a smaller box for the pocket.',
      shapes: ['M380 160 Q500 120 620 160 Q670 320 650 490 L350 490 Q330 320 380 160 Z', 'M400 350 L600 350 L605 460 L395 460 Z', 'M455 140 Q500 60 545 140'] },
    { id: 'candle', kind: 'thing', what: 'a melting candle', start: 'A short cylinder on a wide plate, with a teardrop on top.',
      shapes: ['e 500 460 210 48', 'e 500 240 75 22', 'M425 240 L425 450', 'M575 240 L575 450', 'M500 215 Q455 160 500 85 Q545 160 500 215 Z'] },

    // Plants
    { id: 'cactus', kind: 'plant', what: 'a cactus in a pot', start: 'A tall soft pill, standing in a pot that narrows at the bottom.',
      shapes: ['e 500 235 85 165', 'M385 380 L615 380 L580 530 L420 530 Z', 'e 620 215 38 65 20'] },
    { id: 'mushroom', kind: 'plant', what: 'a mushroom', start: 'A dome, a flat ellipse closing it, then a fat stem.',
      shapes: ['M280 300 Q300 90 500 90 Q700 90 720 300', 'e 500 300 220 45', 'M445 335 Q460 430 425 510', 'M555 335 Q540 430 580 510'] },
    { id: 'leaf', kind: 'plant', what: 'one big leaf', start: 'Draw the middle vein as one bending line. Hang both sides off it.',
      shapes: ['M200 480 Q450 380 790 130', 'M260 455 Q340 170 790 130', 'M260 455 Q660 470 790 130'] },
    { id: 'pear', kind: 'plant', what: 'a pear', start: 'A small circle sitting on a big one. Join them with two curves.',
      shapes: ['e 500 385 145 130', 'e 510 225 80 85', 'M515 140 Q520 95 555 70'] },
    { id: 'tulip', kind: 'plant', what: 'a tulip', start: 'An egg for the flower and one long lazy curve for the stem.',
      shapes: ['e 520 170 85 110', 'M520 280 Q540 410 490 560', 'M495 540 Q400 430 370 290 Q470 370 505 490'] },
    { id: 'bonsai', kind: 'plant', what: 'a tiny bonsai tree', start: 'An S for the trunk, then three flat clouds.',
      shapes: ['M330 480 L680 480 L650 540 L360 540 Z', 'M500 480 Q410 400 500 320 Q570 260 520 170', 'e 530 140 135 55', 'e 360 280 100 42', 'e 660 300 110 44'] },
    { id: 'pinecone', kind: 'plant', what: 'a pine cone', start: 'An egg, then curves crossing both ways. The scales sit in the diamonds.',
      shapes: ['e 500 300 145 215', 'M385 170 Q500 230 640 350', 'M360 280 Q470 340 590 460', 'M615 170 Q500 230 360 350', 'M640 280 Q530 340 410 460'] },
    { id: 'orange', kind: 'plant', what: 'half an orange', start: 'Two circles, one just inside the other. Then cut it like a pie.',
      shapes: ['e 500 300 210', 'e 500 300 180', 'M500 120 L500 480', 'M344 210 L656 390', 'M344 390 L656 210'] },

    // Places
    { id: 'house', kind: 'place', what: 'a tiny crooked house', start: 'A box that leans a little, with a roof slightly too big for it.',
      shapes: ['M350 290 L640 275 L625 500 L365 500 Z', 'M300 300 L480 110 L700 280 Z', 'M455 500 L458 390 L530 388 L530 500'] },
    { id: 'lighthouse', kind: 'place', what: 'a lighthouse', start: 'A tower that narrows as it rises, standing on a lump of rock.',
      shapes: ['M430 460 L460 190 L540 190 L570 460', 'M455 190 L455 120 L545 120 L545 190', 'M440 120 L500 65 L560 120 Z', 'M200 520 Q340 430 500 460 Q680 440 800 520'] },
    { id: 'boat', kind: 'place', what: 'a little sailing boat', start: 'A shallow bowl for the hull. One upright line, then the sail.',
      shapes: ['M290 410 L720 410 Q670 500 580 500 L410 500 Q330 490 290 410 Z', 'M490 410 L490 90', 'M505 100 Q690 240 690 370 L505 370 Z', 'M130 510 Q500 545 870 510'] },
    { id: 'mountain', kind: 'place', what: 'a mountain and a lake', start: 'The waterline first, low on the page. Then one big triangle and one small.',
      shapes: ['M100 400 L900 400', 'M180 400 L440 100 L690 400', 'M560 245 L670 170 L850 400', 'e 520 480 260 38'] },
    { id: 'window', kind: 'place', what: 'the view from a window', start: 'Draw the frame. Then only three things you can see through it.',
      shapes: ['M280 90 L720 90 L720 470 L280 470 Z', 'M500 90 L500 470', 'M280 270 L720 270', 'M240 470 L760 470 L760 510 L240 510 Z'] },
    { id: 'bridge', kind: 'place', what: 'a stone bridge', start: 'A gentle hump, then a half circle cut out underneath.',
      shapes: ['M130 330 Q500 150 870 330', 'M330 450 Q340 270 500 270 Q660 270 670 450', 'M130 450 L870 450'] },
    { id: 'tent', kind: 'place', what: 'a tent at night', start: 'One triangle facing you and one line going back.',
      shapes: ['M240 460 L400 160 L560 460 Z', 'M400 160 L670 200 L800 430 L560 460', 'M400 160 L370 460', 'e 740 110 42'] },
    { id: 'stairs', kind: 'place', what: 'stairs going somewhere', start: 'A zigzag climbing the page. Decide what is at the top later.',
      shapes: ['M200 510 L200 430 L320 430 L320 350 L440 350 L440 270 L560 270 L560 190 L680 190', 'M680 190 L680 60 L770 60 L770 190', 'M680 190 L850 190'] },

    // People
    { id: 'hat', kind: 'person', what: 'someone in a hat that is too big', start: 'The brim first, as one wide ellipse. Just a chin shows below.',
      shapes: ['e 500 280 270 60 -4', 'M360 260 Q370 90 500 85 Q630 90 640 255', 'M400 335 Q420 480 500 480 Q580 480 600 330'] },
    { id: 'reader', kind: 'person', what: 'someone reading', start: 'A circle for the head, a bean for the body, a V for the book.',
      shapes: ['e 430 150 65 75 15', 'e 390 350 100 145 10', 'M560 330 L640 390 L730 310', 'M430 270 Q500 390 620 385'] },
    { id: 'dancer', kind: 'person', what: 'a dancer', start: 'One sweeping curve from head to toe. Hang three ovals on it.',
      shapes: ['M560 70 Q400 300 620 550', 'e 550 85 38 46 15', 'e 485 215 55 72 12', 'e 490 345 52 42 -12', 'M490 160 Q620 180 730 90'] },
    { id: 'desk', kind: 'person', what: 'someone asleep at a desk', start: 'The table line, then a head resting on folded arms.',
      shapes: ['M140 410 L860 410', 'e 440 310 85 72 -15', 'M330 405 Q360 360 560 375 Q620 380 610 408', 'M515 350 Q640 180 760 408'] },
    { id: 'fist', kind: 'person', what: 'your own hand in a loose fist', start: 'A box for the palm. Four fingers are one shape before they are four.',
      shapes: ['M370 190 L620 170 L640 400 L390 420 Z', 'M375 285 L630 265', 'M390 400 Q470 300 590 340', 'M420 420 L430 550', 'M600 403 L600 550'] },
    { id: 'lookup', kind: 'person', what: 'a face looking up', start: 'A tilted egg. The eye line curves upward like a smile turned over.',
      shapes: ['e 500 290 150 195 -15', 'M365 270 Q470 150 620 205', 'M435 110 Q560 230 560 470', 'M430 455 L410 560', 'M600 430 L640 550'] },
    { id: 'rain', kind: 'person', what: 'someone walking in the rain', start: 'Umbrella arch on top, a coat like a bell, two legs mid-step.',
      shapes: ['M320 210 Q500 20 680 210 Z', 'e 490 245 38 45', 'M450 290 L535 290 L590 440 L400 440 Z', 'M455 440 L410 550', 'M530 440 L590 545'] },
    { id: 'mitten', kind: 'person', what: 'a hand in a mitten', start: 'A tall rounded shape, then the thumb as a smaller copy of it.',
      shapes: ['M410 410 L405 200 Q420 80 510 80 Q600 85 605 200 L600 410', 'M605 330 Q690 210 730 240 Q760 280 600 410', 'M390 410 L620 410 L620 500 L390 500 Z'] },
  ],

  // Optional extras, for days when the plain idea feels too easy.
  twists: {
    animal: ['It just woke up.', 'It is carrying something too big for it.', 'It is wearing a wool scarf.', 'It is very proud of itself.', 'Something small is riding on its back.', 'It is seen from slightly above.', 'It has heard a strange noise.'],
    thing: ['It is a hundred years old.', 'Something is living inside it.', 'It has been mended with tape.', 'It belongs to a giant.', 'Light it from one side only.', 'It is casting a long shadow.', 'It has a face, but only just.'],
    plant: ['One bug is hiding on it.', 'It has seen better days.', 'Someone very small lives here.', 'The wind is blowing hard.', 'Shade only the shadow side.', 'It is far bigger than it should be.', 'Something has taken a bite.'],
    place: ['It is the middle of the night.', 'One light is on.', 'It has just rained.', 'Nobody has been here for years.', 'Add one tiny person for scale.', 'There is a storm on the way.', 'A cat has claimed it.'],
    person: ['They have just remembered something.', 'They are colder than they expected.', 'Use as few lines as you can.', 'They are trying not to laugh.', 'Draw it once with your eyes on the subject, not the page.', 'They have been here for hours.', 'Shade only one side.'],
  },

  exercises: {
    wrist: [
      { id: 'circles', title: 'Wrist circles', guide: 'circles', offPaper: true, how: 'Put the pencil down. Roll both wrists slowly, five times one way and five the other. Follow the circle if it helps.', tip: 'Small and easy. If anything hurts, stop there.' },
      { id: 'fan', title: 'Open and close', guide: 'fan', offPaper: true, how: 'Spread your fingers wide, hold for two breaths, then close into a soft fist. Shake your hands out in between.', tip: 'Drop your shoulders while you do it.' },
      { id: 'air', title: 'Air eights', guide: 'eight', offPaper: true, how: 'Hold the pencil loosely above the page. Draw big lazy eights in the air, moving from your shoulder, not your fingers.', tip: 'Loosen your grip until the pencil almost slips.' },
    ],
    lines: [
      { id: 'dots', title: 'Dot to dot', guide: 'dots', how: 'Hover from one dot to the other a few times, then draw the line in a single stroke.', tip: 'A confident miss beats a wobbly hit.' },
      { id: 'arcs', title: 'Fan of arcs', guide: 'arcs', how: 'Start every arc from the same corner and let the far end land where it lands. Turn the page and go again.', tip: 'Lock your wrist and swing from the elbow.' },
      { id: 'waves', title: 'Long waves', guide: 'waves', how: 'One wave right across the page without lifting. Then follow it with another, keeping the gap even.', tip: 'Look ahead of the pencil, not at it.' },
    ],
    ellipses: [
      { id: 'lane', title: 'Ellipses in a lane', guide: 'lane', how: 'Fill the lane with ellipses that touch both edges and each other. Go round each one twice.', tip: 'Keep the same speed all the way round.' },
      { id: 'spiral', title: 'Spiral out, spiral in', guide: 'spiral', how: 'Wind outward from the middle, then wind back in. Try the other direction too. It will feel worse, and that is the point.', tip: 'Let your whole forearm slide on the page.' },
      { id: 'tilt', title: 'Opening ellipses', guide: 'tilt', how: 'Keep the width the same and open the ellipse a little more each time, from a thin sliver to a full circle.', tip: 'The ends are always round, never pointed.' },
    ],
    forms: [
      { id: 'boxes', title: 'Quick boxes', guide: 'boxes', how: 'Draw a square, draw a second one behind it, and join the corners. Fill a page with them at different sizes.', tip: 'Draw through the box, back edges included.' },
      { id: 'cans', title: 'Tin cans', guide: 'cans', how: 'One ellipse, two straight sides, then a slightly rounder ellipse at the bottom.', tip: 'The lower ellipse is rounder because you see more of it.' },
      { id: 'beans', title: 'Bendy beans', guide: 'beans', how: 'Two circles joined by a pinch on one side and a stretch on the other. This is every torso you will ever draw.', tip: 'Add a curve around the middle to show it is round.' },
    ],
    control: [
      { id: 'pressure', title: 'Light to heavy', guide: 'pressure', how: 'Start each stroke so light you can hardly see it and finish it dark. Then do the next one the other way round.', tip: 'Change the pressure, not the speed.' },
      { id: 'hatch', title: 'Five greys', guide: 'hatch', how: 'Shade five boxes from pale to dark using only parallel lines. Closer lines make a darker box.', tip: 'Lift the pencil between strokes. No zigzags.' },
    ],
  },

  skills: {
    line: 'Line control', ellipse: 'Ellipses', form: 'Form', proportion: 'Proportion', perspective: 'Perspective',
    light: 'Light and shadow', gesture: 'Gesture', observation: 'Seeing', imagination: 'Ideas', composition: 'Composition',
  },

  // What the finish screen asks about, and which skill each answer points to.
  struggles: [
    { label: 'Steady lines', skill: 'line' },
    { label: 'Ellipses', skill: 'ellipse' },
    { label: 'Making it look solid', skill: 'form' },
    { label: 'Proportions', skill: 'proportion' },
    { label: 'Inventing details', skill: 'imagination' },
  ],

  // Longer things to draw later on.
  studies: [
    { id: 'line-plane', skill: 'line', min: 15, title: 'Fifty straight lines', how: 'Fill one page with dot-to-dot lines, from thumb length up to the full width of the page.', why: 'Long lines get steady when they come from the shoulder.' },
    { id: 'line-contour', skill: 'line', min: 20, title: 'A shoe in one line', how: 'Draw a shoe without lifting the pencil. When you get stuck, travel back along a line you already made.', why: 'It teaches you to commit to a line.' },
    { id: 'line-weight', skill: 'line', min: 20, title: 'Redraw it with line weight', how: 'Take an old sketch and redraw it with thick lines on the shadow side and thin lines facing the light.', why: 'Line weight adds depth before any shading.' },
    { id: 'ellipse-kitchen', skill: 'ellipse', min: 20, title: 'Everything round in the kitchen', how: 'Cups, pans, jars and lids, all on one page. Draw each ellipse all the way round, even the hidden part.', why: 'Real objects show you how ellipses open below eye level.' },
    { id: 'ellipse-stack', skill: 'ellipse', min: 15, title: 'A wobbly stack of bowls', how: 'Draw five bowls stacked badly. Each one tilts around its own centre line.', why: 'Tilted ellipses are where most cups go wrong.' },
    { id: 'form-fruit', skill: 'form', min: 25, title: 'Wrap a piece of fruit', how: 'Draw a pear or a pepper, then wrap curved lines around it as if it were tied with string.', why: 'Cross contours make you think about the side you cannot see.' },
    { id: 'form-animal', skill: 'form', min: 30, title: 'An animal out of boxes', how: 'Pick a photo of a dog or horse. Build it from boxes and tubes only, with no fur and no face.', why: 'Simple solids are what let you turn a subject in space.' },
    { id: 'form-cloth', skill: 'form', min: 30, title: 'A towel on a hook', how: 'Hang a towel and draw only the main folds. Follow each one from the hook to the edge.', why: 'Folds make sense once you know where the cloth is held.' },
    { id: 'prop-negative', skill: 'proportion', min: 25, title: 'Draw the gaps in a chair', how: 'Ignore the chair. Draw only the shapes of empty space between its legs and slats.', why: 'You have no habits about gaps, so you draw what is there.' },
    { id: 'prop-upside', skill: 'proportion', min: 30, title: 'Copy a portrait upside down', how: 'Turn a photo or drawing on its head and copy it like that. Flip it only when you finish.', why: 'It stops you drawing symbols of eyes and noses.' },
    { id: 'prop-heads', skill: 'proportion', min: 20, title: 'Five standing figures', how: 'Mark each figure at about seven and a half heads tall. Hips land near halfway and knees near a quarter.', why: 'A few landmarks fix most figures.' },
    { id: 'persp-room', skill: 'perspective', min: 40, title: 'The corner of your room', how: 'Mark your eye level first. Edges above it slope down, edges below it slope up.', why: 'You can check every line against the real thing.' },
    { id: 'persp-street', skill: 'perspective', min: 40, title: 'A street with one vanishing point', how: 'Put one dot on the horizon. Send every kerb, roof and window edge that goes away from you towards it.', why: 'One-point perspective is enough for a surprising number of places.' },
    { id: 'light-egg', skill: 'light', min: 30, title: 'One egg, one lamp', how: 'Light an egg from one side. Find the light side, the shadow side, the bounced light and the cast shadow.', why: 'Every rounded thing you shade is a version of this egg.' },
    { id: 'light-two', skill: 'light', min: 20, title: 'Only two values', how: 'Draw something under strong light using black and white only. Every area has to pick a side.', why: 'Clear shadow shapes matter more than smooth shading.' },
    { id: 'gesture-30', skill: 'gesture', min: 10, title: 'Twenty people, thirty seconds each', how: 'Pause a dance or sports video at random and catch the pose in a few lines. Then move on.', why: 'You learn to see the action before the outline.' },
    { id: 'gesture-cafe', skill: 'gesture', min: 20, title: 'Strangers who keep moving', how: 'Sketch people somewhere public. When one leaves, start another and leave the first unfinished.', why: 'It cures the need to finish every drawing.' },
    { id: 'obs-hand', skill: 'observation', min: 30, title: 'Your other hand, three times', how: 'One pose flat, one holding something, one pointing at you. Block in the mitten shape before the fingers.', why: 'It is a free model that never gets bored.' },
    { id: 'obs-memory', skill: 'observation', min: 20, title: 'Look, hide, draw', how: 'Study an object for one minute, hide it and draw it. Then look again and correct in another colour.', why: 'The corrections show you exactly what you missed.' },
    { id: 'obs-master', skill: 'observation', min: 45, title: 'Copy a drawing you love', how: 'Choose a pencil or ink drawing by an artist you admire. Copy it slowly and ask why each line is there.', why: 'You borrow decisions you would not have made yourself.' },
    { id: 'imag-blob', skill: 'imagination', min: 15, title: 'Ten creatures from ten blobs', how: 'Scribble ten random blobs without thinking. Then find a creature in each and add only what it needs.', why: 'Reacting to a mark is easier than inventing from nothing.' },
    { id: 'imag-mash', skill: 'imagination', min: 25, title: 'Cross two objects', how: 'Choose two things on your desk and design something that is half of each. Draw three versions.', why: 'The second and third versions are where new ideas turn up.' },
    { id: 'imag-room', skill: 'imagination', min: 30, title: 'A room that describes its owner', how: 'Draw a room with nobody in it. Pick five objects that tell us who lives there.', why: 'Details come easily when they have a job to do.' },
    { id: 'comp-thumbs', skill: 'composition', min: 15, title: 'Six thumbnails of one scene', how: 'Take today\'s idea and plan it six ways in matchbox-size frames. Try far away, very close and from above.', why: 'The first layout is rarely the best one.' },
    { id: 'comp-film', skill: 'composition', min: 20, title: 'Three frames from a film', how: 'Pause a film you love three times. Reduce each frame to three greys and big shapes.', why: 'You see how the shot was built once the detail is gone.' },
  ],
};

if (typeof module !== 'undefined') module.exports = CONTENT;
