/* =============================================================================
   Die Sternenbuehne der Kisuno-App fuer die Webseite: Galaxie, Berge, Globus
   und das K mit dem goldenen Stern, wie auf der Anmeldung und dem
   Willkommensbildschirm der Telefon-App.

   ERZEUGT aus ui/src/auth/stage/*.ts des Kisuno-Repositorys (Stand
   2026-12-15) durch Entfernen der Typen. Nicht von Hand aendern,
   sondern die Quelle in der App pflegen und neu erzeugen. Abweichungen fuer
   die Webseite: hoechstens 1.5 Bildpunkte je CSS-Pixel, keine Anforderung
   der starken Grafikkarte, pause() und resume() fuer eine Buehne ausserhalb
   des Bildes.

   window.KisunoStage.create(canvas, { story: 'full' | 'short', still, onLost })
   liefert setRegion, pulse, attend, warp, pause, resume und destroy.
   ============================================================================= */
(function () {
  'use strict';
  /* ---- land.ts ---- */
  /**
   * Where there is land on Earth, for the globe of the sign-in stage: a 256 × 128 bitmap (one bit
   * per cell, 1 for land, rows from the north), as the welcome screen of the phone app has it.
   */
  const landBits = atob(
    '////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////Dj///////6n////////////////////////////////8AAACAAAAgP8AP////////////////////////////8AAAP/gAAAAAAA+gf//////////////////////////wAAAfQAAAAAAAADg////////////////////g//////AAAAQAAAAGYAAAf8H//////////////////4AJ////8AAAAAAAAD4AAP//4AAfn/////////x/////4AB////wAAAAAAAAcAAL///gKAef////////+H/////8zD///+AAAAAAAAHAHH/////8A/AAO//P/+AAM//////+H///wAAAAAIAAcA//////////uAA/gP//z/5//////4f//+AAAAB/8AAB73//////////9/+D////////////w///gAAAAf//mf//f////////////+H////////////D//gAAAAD///f////////////////5////////////4P/4A/AAA/3+P////////////////CAf///////+8T/Af8AD8AAH+f/////////////////4AP////////ghTwA/gAAAAB/n//////////////////wA////////8APwAB8AAAAAP+f///////////////z/gAB/sX/////gA/mAAwAAAAA/4///////////////8OAAABeAD/////AD/8AAAAAAMBPB/////////////+ABwAAABkAH/////gH/wAAAAAAwDcf/////////////gAfAAAAQAAH/////wf/gAAAAADgPB/////////////4AB4AAAAAAAH/////3//wAAAAB3A///////////////8AHAAAAAAAAP/////P//gAAAAHeP///////////////8AYAAAAAAAAf///////8AAAAAB7////////////////wBAAAAAAAAA///////+YAAAAABf///////////////9gAAAAAAAAAB////v//DwAAAAAf/////5//////////0AAAAAAAAAAD///+P/8HAAAAAA/////+B/////////+QAAAAAAAAAAP////v/+AAAAAAB///9nwHf////////wAAAAAAAAAAB////2/9gAAAAAAH/v/ifj9////////+OAAAAAAAAAAH//////AAAAAAAP8nP8AfH/////////w4AAAAAAAAAAf/////8AAAAAAB/wnP3x+P////////4AAAAAAAAAAAA//////AAAAAAAH+CG7//4/////////AYAAAAAAAAAAD/////4AAAAAAAfwARn//j///////wYBgAAAAAAAAAAH/////AAAAAAAA+AmGf//P///////4wMAAAAAAAAAAAP////8AAAAAAAAj/AAF//////////DHwAAAAAAAAAAA/////gAAAAAAAH/8AAH/////////4J8AAAAAAAAAAAA////8AAAAAAAA//8GAf/////////wOAAAAAAAAAAAAB////AAAAAAAAH//8/L//////////gQAAAAAAAAAAAAG//+8AAAAAAAAf//////////////+AAAAAAAAAAAAAAP/8AYAAAAAAAD//////+////////4AAAAAAAAAAAAAAX/gBgAAAAAAA/////9/5////////AAAAAAAAAAAAAAAv+ACAAAAAAAD/////7/wf//////4AAAAAAAAAAAAAADf4AAAAAAAAAf/////v/uB//////IAAAAAAAAAAAAAAE/gBgAAAAAAD//////f/8B/////5gAAAAAAAAAAAAAAB+ADwAAAAAAP/////8//wH//f/+AAAAAAAAAAAAAAAAH4MBgAAAAAA//////7//AH/w/8gAAAAAAAAAAAAAAAAfxwA4AAAAAD//////n/4AP+B/mAAAAAAAAAAAAAAAAAf+ABAAAAAAP//////P/AA/gH/AGAAAAAAAAAAAAAAAAP4AAAAAAAA//////8/wAD8AX+AYAAAAAAAAAAAAAAAAD+AAAAAAAD//////78AAPgAf8BgAAAAAAAAAAAAAAAAD4AAAAAAAP///////AAAeAA/wDAAAAAAAAAAAAAAAAADgAAAAAAA///////gAAB4ACfADAAAAAAAAAAAAAAAAAGD+wAAAAB///////+AADgAI4AQAAAAAAAAAAAAAAAAAP//gAAAAD///////wAANAAhABQAAAAAAAAAAAAAAAAAb//AAAAAH///////AAAMADAAHAAAAAAAAAAAAAAAAAAH//AAAAAP//////4AAAwAGAMMAAAAAAAAAAAAAAAAAAf//gAAAAOw/////gAAAADcB4AAAAAAAAAAAAAAAAAAB///AAAAAAAf///8AAAAAOwPAAAAAAAAAAAAAAAAAAAP//8AAAAAAB////gAAAAAfB8AAAAAAAAAAAAAAAAAAB///4AAAAAAP///4AAAAAA8fzoAAAAAAAAAAAAAAAAAP///4AAAAAA//+/AAAAAABx/MGAAAAAAAAAAAAAAAAA////4AAAAAD//78AAAAAADz7gNgAAAAAAAAAAAAAAAB////+AAAAAH///gAAAAAAPHuO/4AAAAAAAAAAAAAAAP////8AAAAAP//8AAAAAAAYAcA/wAAAAAAAAAAAAAAAf////4AAAAAf//wAAAAAAAcAAA/sAAAAAAAAAAAAAAB/////gAAAAB///AAAAAAAA+AAD+AAAAAAAAAAAAAAAD////+AAAAAH//8AAAAAAAAADADMAAAAAAAAAAAAAAAP////wAAAAAP//4AAAAAAAAAAAAYAAAAAAAAAAAAAAAf///+AAAAAA///gAAAAAAAAAA4QAAAAAAAAAAAAAAAA////4AAAAAH//+DAAAAAAAAAPjAAAAAAAAAAAAAAAAD////gAAAAA///4cAAAAAAAAH+GAAAAAAAAAAAAAAAAH///8AAAAAD///jwAAAAAAAA/88AAAAAAAAAAAAAAAAH///wAAAAAP//4fAAAAAAAAH//wAAAgAAAAAAAAAAAAP///AAAAAAf//B4AAAAAAAA///gAAAAAAAAAAAAAAAA///4AAAAAB//4HgAAAAAAAf///AAAAAAAAAAAAAAAAD///gAAAAAD//gcAAAAAAAD///+AEAAAAAAAAAAAAAAP//8AAAAAAP//BwAAAAAAAf///8AAAAAAAAAAAAAAAA//+AAAAAAA//4HAAAAAAAB////wAAAAAAAAAAAAAAAH//wAAAAAAD//AAAAAAAAAH////gAAAAAAAAAAAAAAAf//AAAAAAAH/4AAAAAAAAAf///+AAAAAAAAAAAAAAAB//4AAAAAAAf/gAAAAAAAAB////4AAAAAAAAAAAAAAAH//AAAAAAAA/8AAAAAAAAAD////gAAAAAAAAAAAAAAAf/4AAAAAAAB/gAAAAAAAAAP///+AAAAAAAAAAAAAAAB//gAAAAAAAH8AAAAAAAAAA/gf/wAAAAAAAAAAAAAAAP/8AAAAAAAAdAAAAAAAAAADgAv/AAAAAAAAAAAAAAAA//AAAAAAAAAAAAAAAAAAAAAAAf4AAQAAAAAAAAAAAAD/8AAAAAAAAAAAAAAAAAAAAAAB/gAAgAAAAAAAAAAAAP/AAAAAAAAAAAAAAAAAAAAAAAB4AADgAAAAAAAAAAAB/wAAAAAAAAAAAAAAAAAAAAAAAAAAAMAAAAAAAAAAAAH+AAAAAAAAAAAAAAAAAAAAAAAAHAADAAAAAAAAAAAAAfwAAAAAAAAAAAAAAAAAAAAAAAAYAAcAAAAAAAAAAAAA/AAAAAAAAAAAAAAAAAAAAAAAAAAADAAAAAAAAAAAAAHwAAAAAAAAAAAAAAAAAAAAAAAAAAA4AAAAAAAAAAAAAfgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD+AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAPwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAeAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAB4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADwAAAAAAAAAAAAAAAAAHwAAAAAAAAAAAAAAAAAAAAAA8AAAAAAAAAAAAAAAAAg/gGB8AAAAAAAAAAAAAAAAAAfgAAAAAAAAAAAAfwAD///////8AAAAAAAAAAAAAAAAB/AAAAAAAAAAAA///8f////////4AAAAAAAAAAAAAAD/4AAAAAAAAPAf///////////////AAAAAAAAAAAAAAP/gAAAAA/////////////////////8AAAAAAAAAD/4D//AAAAA//////////////////////8AAAAABv/3P////4AAAAP//////////////////////wAAAA//////////4AAAH//////////////////////wAAAB///////////+AAH//////////////////////+AMA//////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////w==',
  );

  /** Whether the point at `latitude` and `longitude` (degrees) lies on land. */
  function isLand(latitude        , longitude        )          {
    if (latitude > 84) {
      return false;
    }
    const x = Math.floor(((longitude + 180) / 360) * 256) & 255;
    const y = Math.min(127, Math.max(0, Math.floor(((90 - latitude) / 180) * 128)));
    return ((landBits.charCodeAt((y * 256 + x) >> 3) >> (7 - (x & 7))) & 1) === 1;
  }

  /* ---- story.ts ---- */
  /**
   * The timeline and the framing of the sign-in stage, without WebGL so tests can hold them: which
   * picture turns into which and when, where the camera stands so the picture fits beside the
   * card, and how far the star field reaches. The same story as the welcome screen of the phone
   * app (`ParticleStory.swift`).
   */

  /** The four pictures of the stage, by the index of their shape. */
  const picture = { galaxy: 0, mountains: 1, globe: 2, k: 3 }         ;

  /** One of {@link picture}. */
                                                               

  /** One turn from picture `from` to picture `to`. */
                            
                  
                
                                                
                  
                                  
                     
                                                                                        
                   
                                       
                                           
                                                                    
                         
   

  /** The whole timeline: an opening that arrives at the K, then a round that repeats. */
                          
                                                                                      
                           
                                 
                                                                                      
                
                                                    
                   
                                                           
                       
   

  /** A turn from one picture to the next in the round takes this long. */
  const turning = 3.2;

  /** The round, as the pictures follow each other. */
  const round                     = [picture.k, picture.galaxy, picture.mountains, picture.globe];

  /** How long a picture stands before the next turn; the K twice as long as the others. */
  function standing(shown         )         {
    return shown === picture.k ? 7 : 3.5;
  }

  /** A turn with the swing and the order of arrival that suit the picture it ends in. */
  function turn(from         , to         , start        )          {
    const base = { from, to, start, duration: turning };
    switch (to) {
      case picture.galaxy:
        return { ...base, spread: 1, arc: [0, 0, 0], delaySlot: 1 };
      case picture.mountains:
        return { ...base, spread: 1.6, arc: [0, 0.55, 0], delaySlot: 0 };
      case picture.globe:
        return { ...base, spread: 0.8, arc: [0, 0, 0.25], delaySlot: 1 };
      default:
        return { ...base, spread: 1.2, arc: [0, 0, 0], delaySlot: 2 };
    }
  }

  /** The story of the given kind, followed by the round for as long as the page stays. */
  function makeStory(kind               )        {
    const opening            =
      kind === 'full'
        ? [
            {
              from: 0,
              to: 1,
              start: 1.5,
              duration: 3.8,
              spread: 1.6,
              arc: [0, 0.55, 0],
              delaySlot: 0,
            },
            {
              from: 1,
              to: 2,
              start: 6.8,
              duration: 2.6,
              spread: 0.8,
              arc: [0, 0, 0.25],
              delaySlot: 1,
            },
            { from: 2, to: 3, start: 11.2, duration: 3, spread: 1.2, arc: [0, 0, 0], delaySlot: 2 },
          ]
        : [{ from: 0, to: 3, start: 0.6, duration: 3.5, spread: 1.2, arc: [0, 0, 0], delaySlot: 2 }];
    const end = kind === 'full' ? 14.2 : 4.1;
    const segments = [...opening];
    let time = end + standing(picture.k);
    let current          = picture.k;
    for (let step = 1; step <= round.length; step++) {
      const next = round[step % round.length] ?? picture.k;
      segments.push(turn(current, next, time));
      time += turning;
      if (next !== picture.k) {
        time += standing(next);
      }
      current = next;
    }
    return { kind, segments, end, period: time - end, orbitStart: kind === 'full' ? 6.8 : 0 };
  }

  /** A turn that stays on the K, for a story without turns. */
  const stillSegment          = {
    from: 3,
    to: 3,
    start: 0,
    duration: 1,
    spread: 0,
    arc: [0, 0, 0],
    delaySlot: 2,
  };

  /** The time within the story: after its end it runs round and round. */
  function localTime(story       , time        )         {
    return time > story.end ? story.end + ((time - story.end) % story.period) : time;
  }

  /** The turn in effect at `time` and how far it has come (0 to 1). */
  function phaseAt(story       , time        )                                         {
    const local = localTime(story, time);
    let segment = story.segments.at(0) ?? stillSegment;
    let progress = 0;
    for (const candidate of story.segments) {
      if (local >= candidate.start) {
        segment = candidate;
        progress = Math.min(1, (local - candidate.start) / candidate.duration);
      }
    }
    return { segment, progress };
  }

  /** The picture that stands at `time`, or the one a turn is heading for once it is half way. */
  function pictureAt(story       , time        )          {
    const { segment, progress } = phaseAt(story, time);
    return progress >= 0.5 ? segment.to : segment.from;
  }

  /** Smoothstep on 0 to 1. */
  function ease(x        )         {
    const t = Math.max(0, Math.min(1, x));
    return t * t * (3 - 2 * t);
  }

  /** Half the opening angle of the camera, as a tangent (a field of view of 50°). */
  const tanHalfFov = Math.tan((25 * Math.PI) / 180);

  /** How far every picture reaches with the star's orbit, in the units of the shapes. */
  const pictureHalf                            = [1.32, 1];

  /** A size in CSS pixels. */
                         
                  
                   
   

  /** A place on the canvas in CSS pixels, measured from its top left corner. */
                           
              
              
                  
                   
   

  /** A box on screen in CSS pixels, as `getBoundingClientRect` measures it. */
                        
                 
                
                  
                  
                   
   

  /**
   * Where the picture sits, in CSS pixels of the canvas `view`: right of the card where the card
   * stands at the left with room beside it, else above it (a narrow window, a phone). Both boxes
   * as the browser measures them.
   */
  function pictureRegion(view     , card     )         {
    const right = card.right - view.left;
    if (view.width - right > view.width * 0.42) {
      // A little above the middle, with room for the top bar.
      const top = 76;
      const x = right + 24;
      return { x, y: top, width: view.width - x, height: Math.max(220, view.height - top - 150) };
    }
    const top = 62;
    return { x: 0, y: top, width: view.width, height: Math.max(140, card.top - view.top - top - 6) };
  }

  /** Where the camera stands so the picture fills its region. */
                           
                                                                 
                     
                                                                              
                                      
                                                                                      
                     
   

  /**
   * Frames the picture in `region` (the whole view without one): in its middle, filling at most
   * 80 % of its width and 74 % of its height, as on the phone.
   */
  function frameCamera(region               , view      )         {
    const area = region ?? { x: 0, y: 0, ...view };
    const aspect = view.width / view.height;
    const offset                   = [
      ((area.x + area.width / 2) / view.width) * 2 - 1,
      1 - ((area.y + area.height / 2) / view.height) * 2,
    ];
    const reachX = Math.max(0.12, (area.width / view.width) * 0.8);
    const reachY = Math.max(0.12, (area.height / view.height) * 0.74);
    const distance = Math.max(
      pictureHalf[0] / (tanHalfFov * aspect * reachX),
      pictureHalf[1] / (tanHalfFov * reachY),
      2.4,
    );
    const picturePx = (view.height * pictureHalf[1]) / (tanHalfFov * distance);
    const dotScale = Math.max(0.62, Math.min(1, 260 / picturePx));
    return { distance, offset, dotScale };
  }

  /** The star field of the phone app: a box of this half size, this deep behind the picture. */
  const starFieldBox = { half: [4.6, 5.6]         , deep: 7, count: 9000 };

  /** How many stars the phone app shows in its box. */
  const starsOnPhone = 3400;

  /**
   * How far the star field is stretched so it reaches every corner of the view at its deepest,
   * wherever the picture sits, and which share of its stars stays visible so the field is as dense
   * as on the phone.
   */
  function starField(camera        , view      )                                            {
    // A quarter more than the view, for the slow sway of the camera.
    const edge = 1.25;
    const depth = camera.distance + starFieldBox.deep;
    const aspect = view.width / view.height;
    const scale                   = [
      Math.max(
        1,
        (tanHalfFov * depth * aspect * (1 + Math.abs(camera.offset[0])) * edge) /
          starFieldBox.half[0],
      ),
      Math.max(
        1,
        (tanHalfFov * depth * (1 + Math.abs(camera.offset[1])) * edge) / starFieldBox.half[1],
      ),
    ];
    const keep = Math.min(1, (starsOnPhone / starFieldBox.count) * scale[0] * scale[1]);
    return { scale, keep };
  }

  /* ---- shapes.ts ---- */
  /**
   * The particles of the sign-in stage and where each one stands in the four pictures: a spiral
   * galaxy, the Matterhorn with its neighbours, the globe with the land of the Earth, and the K of
   * Kisuno. The same pictures as the welcome screen of the phone app; a fixed seed draws the same
   * stage every time.
   */

  /** A point in the space of the shapes. */
                                              

  /** A point of an outline. */
                                         

  /** How many particles of each kind the stage draws. */
  const counts = { bright: 1500, dust: 9000, field: starFieldBox.count, glow: 28 }         ;

  /** Every particle: its place in each picture, its kind, random numbers and arrival delays. */
                              
                  
                                                                                                
                                                                                 
                                                                                             
                       
                                                                                 
                         
                                                                                                
                         
   

  /** The mountains sit a little low, so the star finds room above them. */
  const mountainShift = -0.04;

  /** Where the golden star rests over the galaxy and the mountains, and where beside the K. */
  const starRest       = [-0.62, 0.66 + mountainShift, 0.05];
  const starInK       = [0.84, 0.9, 0];

  /** The galaxy lies tilted: 62° about x, then 20° about z (a 3 × 3 matrix, column after column). */
  const galaxyTilt = (() => {
    const tx = (-62 * Math.PI) / 180;
    const tz = (20 * Math.PI) / 180;
    const cX = Math.cos(tx);
    const sX = Math.sin(tx);
    const cZ = Math.cos(tz);
    const sZ = Math.sin(tz);
    return new Float32Array([cZ, sZ, 0, -sZ * cX, cZ * cX, sX, sZ * sX, -cZ * sX, cX]);
  })();

  /** Radius of the globe. */
  const globeRadius = 0.9;

  /** The element of `list` at `index`, which the caller knows to exist. */
  function at   (list              , index        )    {
    return list[index]     ;
  }

  /** A small seeded generator (mulberry32), so every visit draws the same stage. */
  function seeded(seed        )               {
    let state = seed | 0;
    return () => {
      state = (state + 0x6d2b79f5) | 0;
      let t = Math.imul(state ^ (state >>> 15), 1 | state);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /** Draws all particles of the stage. Takes a moment (some 100 ms), so it runs once. */
  function makeParticles()            {
    const random = seeded(20261205);
    const gauss = () => Math.sqrt(-2 * Math.log(1 - random())) * Math.cos(6.2831853 * random());
    function shuffle   (list     )      {
      for (let j = list.length - 1; j > 0; j--) {
        const swap = Math.floor(random() * (j + 1));
        const kept = at(list, j);
        list[j] = at(list, swap);
        list[swap] = kept;
      }
      return list;
    }
    function walk(line                  , step        )          {
      const out          = [];
      let carry = 0;
      for (let i = 0; i < line.length - 1; i++) {
        const a = at(line, i);
        const b = at(line, i + 1);
        const dx = b[0] - a[0];
        const dy = b[1] - a[1];
        const length = Math.sqrt(dx * dx + dy * dy);
        let d = carry;
        for (; d < length; d += step) {
          out.push([a[0] + (dx * d) / length, a[1] + (dy * d) / length]);
        }
        carry = d - length;
      }
      return out;
    }

    // --- The galaxy: two arms and a core -------------------------------------------------------
    function galaxy(bright         )       {
      if (random() < (bright ? 0.12 : 0.26)) {
        const r0 = Math.abs(gauss()) * 0.15;
        const a0 = random() * 6.2832;
        return [r0 * Math.cos(a0), r0 * Math.sin(a0), gauss() * 0.06];
      }
      const arm = random() < 0.5 ? 0 : Math.PI;
      const r = 0.1 + 1.28 * Math.pow(random(), 0.72);
      const th =
        arm +
        3.3 * Math.log(1 + r * 2.4) +
        gauss() * (bright ? 0.15 : 0.26) * (0.55 + 0.35 / (0.35 + r));
      return [r * Math.cos(th), r * Math.sin(th), gauss() * 0.028];
    }

    // --- The mountains: the skyline, the ridges, snow on the heights ---------------------------
    const base = -0.72;
    const sky                   = [
      [-1.18, -0.46],
      [-1.02, -0.22],
      [-0.9, -0.02],
      [-0.82, 0.12],
      [-0.76, 0.06],
      [-0.66, -0.04],
      [-0.58, -0.1],
      [-0.52, -0.12],
      [-0.42, -0.1],
      [-0.33, 0.02],
      [-0.26, 0.16],
      [-0.2, 0.32],
      [-0.15, 0.5],
      [-0.115, 0.68],
      [-0.1, 0.8],
      [-0.085, 0.88],
      [-0.02, 0.86],
      [0.04, 0.82],
      [0.1, 0.72],
      [0.17, 0.56],
      [0.22, 0.47],
      [0.27, 0.43],
      [0.33, 0.3],
      [0.4, 0.17],
      [0.47, 0.08],
      [0.55, 0.04],
      [0.63, 0],
      [0.72, -0.06],
      [0.8, 0],
      [0.87, 0.1],
      [0.93, 0.04],
      [1, 0.02],
      [1.08, -0.14],
      [1.18, -0.4],
    ];
    const horn                   = [
      [-0.04, 0.85],
      [0.03, 0.6],
      [0.08, 0.36],
      [0.15, 0.12],
      [0.25, -0.1],
      [0.38, -0.3],
      [0.5, -0.45],
    ];
    const ridgeA                   = [
      [-0.82, 0.12],
      [-0.72, -0.4],
    ];
    const ridgeB                   = [
      [0.87, 0.1],
      [0.84, -0.38],
    ];
    function skyY(x        )         {
      const first = at(sky, 0);
      if (x <= first[0]) {
        return first[1];
      }
      for (let i = 0; i < sky.length - 1; i++) {
        const a = at(sky, i);
        const b = at(sky, i + 1);
        if (x <= b[0]) {
          return a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0]);
        }
      }
      return at(sky, sky.length - 1)[1];
    }
    function lineX(line                  , y        )         {
      const first = at(line, 0);
      if (y >= first[1]) {
        return first[0];
      }
      for (let i = 0; i < line.length - 1; i++) {
        const a = at(line, i);
        const b = at(line, i + 1);
        if (y >= b[1]) {
          return a[0] + ((b[0] - a[0]) * (a[1] - y)) / (a[1] - b[1]);
        }
      }
      return at(line, line.length - 1)[0];
    }
    const ridgeX = (x        , y        ) =>
      x < -0.52 ? lineX(ridgeA, y) : x > 0.72 ? lineX(ridgeB, y) : lineX(horn, y);
    function snow(y        )         {
      const h = Math.max(0, Math.min(1, (y + 0.55) / 1.4));
      const b = Math.max(0, Math.min(1, (y - base) / 0.3));
      return (0.1 + 0.9 * Math.pow(h, 1.3)) * b * b * (3 - 2 * b);
    }
    const mountainWeight = (x        , y        ) => snow(y) * (x < ridgeX(x, y) ? 1 : 0.3);
    const mountainZ = (x        , y        ) =>
      0.2 * Math.max(0, 1 - Math.abs(x - ridgeX(x, y)) / 0.42);
    function ridgeForm()         {
      const form         = [];
      const lattice         = [];
      const step = 0.032;
      for (const q of walk(sky, 0.019)) {
        form.push([q[0], q[1] + mountainShift, mountainZ(q[0], q[1])]);
      }
      for (const line of [horn, ridgeA, ridgeB]) {
        walk(line, 0.022).forEach((q, n) => {
          if (n > 1 && random() < snow(q[1])) {
            form.push([q[0], q[1] + mountainShift, mountainZ(q[0], q[1]) + 0.02]);
          }
        });
      }
      let row = 0;
      for (let y = 0.88; y > base; y -= step * 0.866, row++) {
        for (let x = -1.18 + ((row % 2) * step) / 2; x < 1.18; x += step) {
          if (y < skyY(x) - 0.03 && random() < mountainWeight(x, y)) {
            lattice.push([x, y + mountainShift, mountainZ(x, y)]);
          }
        }
      }
      return form.concat(shuffle(lattice));
    }
    function ridgeExtra()       {
      for (;;) {
        const x = -1.18 + 2.36 * random();
        const y = base + 1.6 * random();
        if (y < skyY(x) - 0.01 && random() < mountainWeight(x, y)) {
          return [x, y + mountainShift, mountainZ(x, y) + gauss() * 0.03];
        }
      }
    }
    function ridgeDust()       {
      for (;;) {
        const x = -1.18 + 2.36 * random();
        const y = base + 1.6 * random();
        if (y < skyY(x) && random() < Math.sqrt(mountainWeight(x, y))) {
          return [x, y + mountainShift, mountainZ(x, y) + gauss() * 0.05];
        }
      }
    }

    // --- The globe: points on the land of the Earth ---------------------------------------------
    function onSphere(latitude        , longitude        , scale = 1)       {
      const p = (latitude * Math.PI) / 180;
      const l = (longitude * Math.PI) / 180;
      const r = globeRadius * scale;
      return [r * Math.cos(p) * Math.sin(l), r * Math.sin(p), r * Math.cos(p) * Math.cos(l)];
    }
    function landPoint(scale        )       {
      for (;;) {
        const latitude = (Math.asin(2 * random() - 1) * 180) / Math.PI;
        const longitude = random() * 360 - 180;
        if (isLand(latitude, longitude)) {
          return onSphere(latitude, longitude, scale);
        }
      }
    }
    function globeForm()         {
      const form         = [];
      const total = 4900;
      for (let k = 0; k < total; k++) {
        const latitude = (Math.asin(1 - (2 * (k + 0.5)) / total) * 180) / Math.PI;
        const longitude = ((k * 137.50776405) % 360) - 180;
        if (isLand(latitude, longitude)) {
          form.push(onSphere(latitude, longitude));
        }
      }
      return form;
    }
    const globeExtra = () => landPoint(1 + Math.abs(gauss()) * 0.015);
    const globeDust = () =>
      random() < 0.8
        ? landPoint(1 + gauss() * 0.006)
        : onSphere((Math.asin(2 * random() - 1) * 180) / Math.PI, random() * 360 - 180);

    // --- The K: its outline and a lattice inside -----------------------------------------------
    const kScale = 0.0125;
    // The three pieces of the K (stem, arm, leg) on the grid of the app icon.
    const kGrid                                = [
      [
        [50, 40],
        [84, 40],
        [84, 160],
        [50, 160],
      ],
      [
        [116, 40],
        [158, 40],
        [92, 116],
        [92, 67.6],
      ],
      [
        [92, 129.1],
        [112.2, 105],
        [160, 160],
        [118, 160],
      ],
    ];
    const kPieces = kGrid.map((piece) =>
      piece.map(([x, y])        => [(x - 105) * kScale, (100 - y) * kScale]),
    );
    const kSides = kPieces.map((piece) => {
      let cx = 0;
      let cy = 0;
      for (const q of piece) {
        cx += q[0] / piece.length;
        cy += q[1] / piece.length;
      }
      const a = at(piece, 0);
      const b = at(piece, 1);
      return (cx - a[0]) * (b[1] - a[1]) - (cy - a[1]) * (b[0] - a[0]) > 0 ? 1 : -1;
    });
    const kJoint        = [(92 - 105) * kScale, (100 - 122) * kScale];
    function kDepth(index        , x        , y        )         {
      const piece = at(kPieces, index);
      let depth = 1e9;
      for (let k = 0; k < piece.length; k++) {
        const a = at(piece, k);
        const b = at(piece, (k + 1) % piece.length);
        const ex = b[0] - a[0];
        const ey = b[1] - a[1];
        depth = Math.min(
          depth,
          (((x - a[0]) * ey - (y - a[1]) * ex) / Math.sqrt(ex * ex + ey * ey)) * at(kSides, index),
        );
      }
      return depth;
    }
    const inK = (x        , y        , inset        ) =>
      [0, 1, 2].some((index) => kDepth(index, x, y) >= inset);
    const kEdge = kPieces.flatMap((piece) => walk([...piece, at(piece, 0)], 0.004));
    function kForm()         {
      const form         = [];
      const n = Math.round((kEdge.length * 0.004) / 0.018);
      for (let j = 0; j < n; j++) {
        const q = at(kEdge, Math.floor((j * kEdge.length) / n));
        form.push([q[0], q[1], 0]);
      }
      const step = 0.036;
      let row = 0;
      for (let y = -0.9; y < 0.9; y += step * 0.866, row++) {
        for (let x = -0.7 + ((row % 2) * step) / 2; x < 0.7; x += step) {
          if (inK(x, y, 0.032)) {
            form.push([x, y, 0]);
          }
        }
      }
      return form;
    }
    function kExtra()       {
      const q = at(kEdge, Math.floor(random() * kEdge.length));
      return [q[0] + gauss() * 0.008, q[1] + gauss() * 0.008, gauss() * 0.05];
    }
    function kDust()       {
      if (random() < 0.05) {
        const q = at(kEdge, Math.floor(random() * kEdge.length));
        return [q[0] + gauss() * 0.012, q[1] + gauss() * 0.012, gauss() * 0.05];
      }
      for (;;) {
        const x = -0.7 + 1.4 * random();
        const y = -0.78 + 1.56 * random();
        if (inK(x, y, 0.01)) {
          return [x, y, Math.max(-0.14, Math.min(0.14, gauss() * 0.07))];
        }
      }
    }
    function kOrder(x        , y        )         {
      const d0 = kDepth(0, x, y);
      const d1 = kDepth(1, x, y);
      const d2 = kDepth(2, x, y);
      if (d0 >= d1 && d0 >= d2) {
        return (0.42 * (y + 0.75)) / 1.5;
      }
      const qx = x - kJoint[0];
      const qy = y - kJoint[1];
      return 0.38 + 0.62 * Math.min(1, Math.sqrt(qx * qx + qy * qy) / 1.316);
    }

    // --- All particles ----------------------------------------------------------------------------
    const count = counts.bright + counts.dust + counts.field + counts.glow + 1;
    const positions = [0, 1, 2, 3].map(
      () => new Float32Array(count * 3),
    )                                     ;
    const kind = new Float32Array(count);
    const put = (shape        , index        , v      ) => {
      positions[shape                 ].set(v, index * 3);
    };
    const forms = [ridgeForm(), shuffle(globeForm()), shuffle(kForm())];
    const extras = [ridgeExtra, globeExtra, kExtra];
    let i = 0;
    for (let j = 0; j < counts.bright; j++, i++) {
      kind[i] = 0;
      put(0, i, galaxy(true));
      for (let shape = 1; shape < 4; shape++) {
        const form = at(forms, shape - 1);
        put(shape, i, j < form.length ? at(form, j) : at(extras, shape - 1)());
      }
    }
    for (let j = 0; j < counts.dust; j++, i++) {
      kind[i] = 1;
      put(0, i, galaxy(false));
      put(1, i, ridgeDust());
      put(2, i, globeDust());
      put(3, i, kDust());
    }
    for (let j = 0; j < counts.field; j++, i++) {
      kind[i] = 2;
      const [hx, hy] = starFieldBox.half;
      const q       = [
        (random() * 2 - 1) * hx,
        (random() * 2 - 1) * hy,
        -starFieldBox.deep + 8.2 * random(),
      ];
      // Upright in every picture, a little closer while the galaxy stands, so the field moves.
      put(0, i, [q[0] * 0.92, q[1] * 0.92, q[2] * 0.85]);
      for (let shape = 1; shape < 4; shape++) {
        put(shape, i, [q[0] + gauss() * 0.35, q[1] + gauss() * 0.35, q[2] + gauss() * 0.35]);
      }
    }
    for (let j = 0; j < counts.glow; j++, i++) {
      kind[i] = 3;
      const offset       = [gauss() * 0.05, gauss() * 0.05, gauss() * 0.05];
      for (let shape = 0; shape < 4; shape++) {
        put(shape, i, offset);
      }
    }
    kind[i] = 4;

    const randomNumbers = new Float32Array(count * 4);
    for (let j = 0; j < count * 4; j++) {
      randomNumbers[j] = random();
    }
    const delays = new Float32Array(count * 3);
    const [, mountains, globe, k] = positions;
    for (let j = 0; j < count; j++) {
      if (j < counts.bright + counts.dust) {
        const mountainY = (mountains[j * 3 + 1] ?? 0) - mountainShift;
        delays[j * 3] = 0.85 * Math.max(0, Math.min(1, (mountainY - base) / 1.6)) + 0.15 * random();
        delays[j * 3 + 1] =
          (0.55 * ((globe[j * 3 + 1] ?? 0) + globeRadius)) / (2 * globeRadius) + 0.45 * random();
        delays[j * 3 + 2] = 0.8 * kOrder(k[j * 3] ?? 0, k[j * 3 + 1] ?? 0) + 0.2 * random();
      } else {
        delays[j * 3] = random();
        delays[j * 3 + 1] = random();
        delays[j * 3 + 2] = random();
      }
    }
    return { count, positions, kind, random: randomNumbers, delays };
  }

  /* ---- shaders.ts ---- */
  /**
   * The shaders of the sign-in stage (WebGL 1): the particles, which move between the four
   * pictures, and the nebula behind them. Ported from the welcome screen of the phone app.
   */

  /** Places and colours of the particles between two pictures, the pointer and the flight out. */
  const particleVertex = [
    'precision highp float;',
    'attribute vec3 aP0,aP1,aP2,aP3,aDly;attribute vec4 aRand;attribute float aKind;',
    'uniform mat4 uVP;uniform mat3 uTilt;uniform vec3 uStar,uPtr,uArc;uniform float uSpr,uStarG,uDl;',
    'uniform float uGal,uGlobe,uT,uFrom,uTo,uP,uPx,uFade,uIn,uDpr,uStarA,uMaxPt,uSz,uWarp,uDist,uAmbKeep;uniform vec2 uOff,uAmbS;',
    'varying vec3 vCol;varying float vA;varying float vK;',
    'vec3 rotY(vec3 p,float a){float c=cos(a),s=sin(a);return vec3(c*p.x+s*p.z,p.y,-s*p.x+c*p.z);}',
    'vec3 rotZ(vec3 p,float a){float c=cos(a),s=sin(a);return vec3(c*p.x-s*p.y,s*p.x+c*p.y,p.z);}',
    'vec3 globePos(vec3 p){return rotZ(rotY(p,uGlobe),0.30);}',
    'vec3 shape(float k){',
    // The star field stays upright with the galaxy, so it covers the corners in every picture.
    '  if(k<0.5)return aKind>1.5?aP0:uTilt*rotZ(aP0,uGal);',
    '  if(k<1.5)return aP1;',
    '  if(k<2.5)return aKind<1.5?globePos(aP2):aP2;',
    '  return aP3;}',
    'void main(){',
    '  float amb=(aKind>1.5&&aKind<2.5)?1.0:0.0;',
    '  float star=aKind>2.5?1.0:0.0;',
    '  float dly=uDl<0.5?aDly.x:(uDl<1.5?aDly.y:aDly.z);',
    '  float pp=clamp(uP*(1.0+uSpr)-dly*uSpr,0.0,1.0);',
    '  float e=pp*pp*pp*(pp*(pp*6.0-15.0)+10.0);',
    '  vec3 p=mix(shape(uFrom),shape(uTo),e);',
    '  p.xy*=mix(vec2(1.0),uAmbS,amb);',
    '  float m=sin(3.14159265*e);float sw=mix(1.0,0.10,amb);',
    '  p=rotY(p,m*(0.45+aRand.z*1.0)*sw);',
    '  p*=1.0+m*0.28*aRand.w*sw;',
    '  p+=m*sw*0.20*vec3(sin(aRand.x*40.0+uT*1.3),cos(aRand.z*37.0+uT*1.1),sin(aRand.w*29.0+uT*0.9));',
    '  p+=sin(3.14159265*pow(e,0.6))*sw*uArc*(0.4+aRand.w);',
    '  p+=0.007*(1.0+amb*4.7)*vec3(sin(uT*0.9+aRand.x*50.0),cos(uT*0.8+aRand.y*40.0),sin(uT*0.7+aRand.z*30.0));',
    '  p*=mix(1.55,1.0,uIn);',
    '  float face=1.0;',
    '  if(aKind<1.5){float wG=(abs(uFrom-2.0)<0.5?1.0-e:0.0)+(abs(uTo-2.0)<0.5?e:0.0);vec3 g=globePos(aP2);face=mix(1.0,mix(0.10,1.0,smoothstep(-0.30,0.25,g.z/0.9)),wG);}',
    '  if(star>0.5)p=uStar+aP0*(1.0+0.25*sin(uT*2.3+aRand.x*30.0))*(1.0+1.4*uStarG);',
    '  vec2 dv=p.xy-uPtr.xy;float f=uPtr.z*exp(-dot(dv,dv)/0.11)*(1.0-star);',
    '  p.xy+=normalize(dv+vec2(1e-4))*f*0.26;p.z+=f*0.35*(aRand.x-0.5);',
    // Signed in: everything streams past the camera.
    '  float w=uWarp*uWarp;p.xy*=1.0+w*(0.35+0.6*aRand.y);p.z+=w*uDist*(0.85+1.1*aRand.x);',
    '  vec4 clip=uVP*vec4(p,1.0);clip.xy+=uOff*clip.w;gl_Position=clip;',
    '  float size;float alpha;vec3 col;',
    '  if(aKind<0.5){size=0.050+0.022*aRand.w;alpha=(0.62+0.38*aRand.x)*(0.82+0.18*sin(uT*(1.0+2.5*aRand.z)+aRand.y*50.0));col=mix(vec3(0.93,0.97,1.0),vec3(0.56,0.80,0.92),aRand.x);}',
    '  else if(aKind<1.5){size=0.028+0.018*aRand.w;alpha=0.24;col=mix(vec3(0.62,0.82,0.95),vec3(0.36,0.55,0.92),aRand.x);}',
    '  else if(aKind<2.5){size=0.05+0.07*aRand.w*aRand.w;alpha=(0.22+0.5*aRand.x)*(0.65+0.35*sin(uT*(0.6+2.0*aRand.z)+aRand.y*60.0));col=mix(vec3(0.85,0.90,1.0),vec3(0.60,0.72,1.0),aRand.z);}',
    '  else if(aKind<3.5){size=0.03+0.03*aRand.w;alpha=0.38*uStarA*(1.0+uStarG);col=vec3(1.0,0.80,0.36);}',
    '  else{size=0.36*(1.0+0.45*uStarG);alpha=uStarA;col=vec3(1.0,0.84,0.44);}',
    '  size*=uSz;',
    '  vec3 ds=p-uStar;float sl=exp(-dot(ds,ds)/0.16)*uStarA*(1.0-star)*(1.0-amb);',
    '  col=mix(col,vec3(1.0,0.86,0.56),min(1.0,sl*0.8));alpha*=1.0+sl*0.7;',
    '  float px=size*uPx/max(clip.w,0.05);float mn=1.6*uDpr;',
    '  if(px<mn){alpha*=max(0.25,px*px/(mn*mn));px=mn;}',
    '  gl_PointSize=min(px,min(uMaxPt,56.0*uDpr))*(1.0-amb*step(uAmbKeep,aRand.y));',
    '  alpha*=1.0-smoothstep(0.72,1.0,uWarp);',
    '  vCol=col;vA=alpha*face*mix(uFade,1.0,star);vK=aKind;}',
  ].join('\n');

  /** A soft round dot; the golden star with its rays. */
  const particleFragment = [
    'precision highp float;',
    'varying vec3 vCol;varying float vA;varying float vK;',
    'void main(){',
    '  vec2 q=gl_PointCoord*2.0-1.0;float r2=dot(q,q);if(r2>1.0)discard;',
    '  float a=exp(-r2*13.0)+exp(-r2*2.6)*(vK<0.5?0.16:0.07)*(1.0-r2);',
    '  if(vK>3.5){float fl=exp(-abs(q.x)*24.0)*exp(-abs(q.y)*3.2)+exp(-abs(q.y)*24.0)*exp(-abs(q.x)*3.2);a=exp(-r2*70.0)*1.3+exp(-r2*8.0)*0.34*(1.0-r2)+fl*0.45*(1.0-r2);}',
    '  gl_FragColor=vec4(vCol*a*vA,1.0);}',
  ].join('\n');

  /** One triangle over the whole view, for the nebula. */
  const backgroundVertex = 'attribute vec2 aPos;void main(){gl_Position=vec4(aPos,0.0,1.0);}';

  /** The night sky: a gradient, three soft clouds of light and a fine grain against banding. */
  const backgroundFragment = [
    'precision highp float;',
    'uniform vec2 uRes,uCtr;uniform float uT,uWarp;',
    'float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}',
    'float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(hash(i),hash(i+vec2(1.0,0.0)),f.x),mix(hash(i+vec2(0.0,1.0)),hash(i+vec2(1.0,1.0)),f.x),f.y);}',
    'float fbm(vec2 p){float v=0.0,a=0.5;for(int i=0;i<3;i++){v+=a*noise(p);p=p*2.03+vec2(17.0,9.0);a*=0.5;}return v;}',
    'void main(){',
    '  vec2 uv=gl_FragCoord.xy/uRes;vec2 p=vec2((uv.x-0.5)*uRes.x/uRes.y,uv.y-0.5)-uCtr;',
    '  vec3 col=mix(vec3(0.012,0.020,0.045),vec3(0.020,0.040,0.085),uv.y);',
    '  float n=fbm(p*1.6+vec2(uT*0.010,-uT*0.006));float n2=fbm(p*3.1-vec2(uT*0.008,uT*0.004)+5.0);',
    '  vec2 c1=vec2(0.16+0.03*sin(uT*0.05),0.30),c2=vec2(-0.20,-0.20+0.03*cos(uT*0.04)),c3=vec2(0.0,0.10);',
    '  float b1=exp(-dot(p-c1,p-c1)/0.16),b2=exp(-dot(p-c2,p-c2)/0.13),b3=exp(-dot(p-c3,p-c3)/0.24);',
    '  col+=vec3(0.18,0.42,0.53)*b1*0.20*(0.45+0.9*n);',
    '  col+=vec3(0.44,0.41,0.71)*b2*0.13*(0.40+0.9*n2);',
    '  col+=vec3(0.07,0.20,0.42)*b3*0.30*(0.55+0.7*n);',
    '  col+=vec3(0.25,0.49,0.79)*pow(n*n2,1.5)*0.10;',
    '  col*=1.0-0.50*min(dot(p,p),1.4);',
    '  col+=vec3(0.10,0.20,0.32)*uWarp*uWarp*exp(-dot(p,p)*2.0);',
    '  col+=(hash(gl_FragCoord.xy+fract(uT)*61.0)-0.5)/255.0*1.6;',
    '  gl_FragColor=vec4(col,1.0);}',
  ].join('\n');

  /* ---- particleStage.ts ---- */
  /**
   * The particle stage behind the sign-in: galaxy, mountains, globe and the K with the golden
   * star over a drifting nebula, as on the welcome screen of the phone app. One WebGL 1 context
   * and one draw call for all particles; no library.
   */
                                       
                                                                

  /** How the stage plays. */
                                         
                                                                               
                         
                                                                                          
                   
                                                                                              
                        
   

  /** What the page can ask of a running stage. */
                                  
                                                                                                
                                               
                                                                      
                                      
                                                          
                                  
                                                                                      
                                                  
                                                            
                        
   

  const uniformNames = [
    'uVP',
    'uTilt',
    'uStar',
    'uPtr',
    'uGal',
    'uGlobe',
    'uT',
    'uFrom',
    'uTo',
    'uP',
    'uPx',
    'uOff',
    'uFade',
    'uIn',
    'uDpr',
    'uStarA',
    'uMaxPt',
    'uSpr',
    'uArc',
    'uStarG',
    'uDl',
    'uSz',
    'uWarp',
    'uDist',
    'uAmbS',
    'uAmbKeep',
  ]         ;

  /** Most pixels the nebula paints per frame; very large windows draw at a lower resolution. */
  const pixelBudget = 5e6;

  /** Product of two 4 × 4 matrices, column after column. */
  function multiply(a              , b              )               {
    const out = new Float32Array(16);
    for (let column = 0; column < 4; column++) {
      for (let row = 0; row < 4; row++) {
        let sum = 0;
        for (let k = 0; k < 4; k++) {
          sum += (a[k * 4 + row] ?? 0) * (b[column * 4 + k] ?? 0);
        }
        out[column * 4 + row] = sum;
      }
    }
    return out;
  }

  /** The camera: perspective, at `distance` from the picture, turned by `yaw` and `pitch`. */
  function viewProjection(
    aspect        ,
    distance        ,
    yaw        ,
    pitch        ,
  )               {
    const f = 1 / tanHalfFov;
    const near = 0.1;
    const far = 60;
    const projection = new Float32Array([
      f / aspect,
      0,
      0,
      0,
      0,
      f,
      0,
      0,
      0,
      0,
      (far + near) / (near - far),
      -1,
      0,
      0,
      (2 * far * near) / (near - far),
      0,
    ]);
    const cy = Math.cos(yaw);
    const sy = Math.sin(yaw);
    const cx = Math.cos(pitch);
    const sx = Math.sin(pitch);
    const turnY = new Float32Array([cy, 0, -sy, 0, 0, 1, 0, 0, sy, 0, cy, 0, 0, 0, 0, 1]);
    const turnX = new Float32Array([1, 0, 0, 0, 0, cx, sx, 0, 0, -sx, cx, 0, 0, 0, 0, 1]);
    const back = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, -distance, 1]);
    return multiply(projection, multiply(back, multiply(turnX, turnY)));
  }

  /** Where the golden star is: up left over galaxy and mountains, circling the globe, beside the K. */
  function starPosition(
    story       ,
    time        ,
    clock        ,
    segment         ,
    progress        ,
  )       {
    const angle = 2.6 + (time - story.orbitStart) * 1.15;
    const orbit       = [1.3 * Math.cos(angle), 0.12 + 0.4 * Math.sin(angle), 1.18 * Math.sin(angle)];
    const place = (shown        )       => (shown === 2 ? orbit : shown === 3 ? starInK : starRest);
    const from = place(segment.from);
    const to = place(segment.to);
    const k = ease(progress);
    return [
      from[0] + (to[0] - from[0]) * k,
      from[1] +
        (to[1] - from[1]) * k +
        0.3 * (1 - ease((time - 0.5) / 2.6)) +
        0.012 * Math.sin(clock * 1.1),
      from[2] + (to[2] - from[2]) * k,
    ];
  }

  /** Compiles and links one program; `null` when the device refuses it. */
  function program(gl                       , vertex        , fragment        )                      {
    const shader = (type        , source        ) => {
      const made = gl.createShader(type);
      if (made === null) {
        return null;
      }
      gl.shaderSource(made, source);
      gl.compileShader(made);
      return gl.getShaderParameter(made, gl.COMPILE_STATUS) === true ? made : null;
    };
    const v = shader(gl.VERTEX_SHADER, vertex);
    const f = shader(gl.FRAGMENT_SHADER, fragment);
    const linked = gl.createProgram();
    if (v === null || f === null) {
      return null;
    }
    gl.attachShader(linked, v);
    gl.attachShader(linked, f);
    gl.linkProgram(linked);
    return gl.getProgramParameter(linked, gl.LINK_STATUS) === true ? linked : null;
  }

  /**
   * Starts the stage on `canvas`. Returns `null` without WebGL or when the device refuses the
   * shaders; the page then keeps its plain night sky.
   */
  function createParticleStage(
    canvas                   ,
    options                      ,
  )                       {
    const context = canvas.getContext('webgl', {
      antialias: false,
      alpha: false,
      powerPreference: 'default',
    });
    if (context === null) {
      return null;
    }
    const gl                        = context;
    const particlesProgram = program(gl, particleVertex, particleFragment);
    const skyProgram = program(gl, backgroundVertex, backgroundFragment);
    if (particlesProgram === null || skyProgram === null) {
      return null;
    }
    const particles = makeParticles();
    const story = makeStory(options.story);
    const u = {}                                                                      ;
    for (const name of uniformNames) {
      u[name] = gl.getUniformLocation(particlesProgram, name);
    }
    const sky = {
      res: gl.getUniformLocation(skyProgram, 'uRes'),
      time: gl.getUniformLocation(skyProgram, 'uT'),
      centre: gl.getUniformLocation(skyProgram, 'uCtr'),
      warp: gl.getUniformLocation(skyProgram, 'uWarp'),
    };
    const buffer = (data              ) => {
      const made = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, made);
      gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
      return made;
    };
    const [galaxy, mountains, globe, k] = particles.positions;
    const attributes = (
      [
        ['aP0', galaxy, 3],
        ['aP1', mountains, 3],
        ['aP2', globe, 3],
        ['aP3', k, 3],
        ['aRand', particles.random, 4],
        ['aKind', particles.kind, 1],
        ['aDly', particles.delays, 3],
      ]         
    ).map(([name, data, size]) => ({
      location: gl.getAttribLocation(particlesProgram, name),
      buffer: buffer(data),
      size,
    }));
    const triangle = buffer(new Float32Array([-1, -1, 3, -1, -1, 3]));
    const trianglePosition = gl.getAttribLocation(skyProgram, 'aPos');
    const pointRange = gl.getParameter(gl.ALIASED_POINT_SIZE_RANGE)                ;
    const maxPoint = pointRange[1] ?? 64;

    // --- Size, region and camera ----------------------------------------------------------------
    let view = { width: 1, height: 1 };
    let dpr = 1;
    let region                = null;
    let aim         = frameCamera(null, view);
    let camera         = aim;
    let placed = false;
    const still = options.still;
    const stillTime = story.end + 1;

    function layout() {
      aim = frameCamera(region, view);
      if (!placed || still) {
        camera = aim;
        placed = view.width > 1;
      }
    }
    function resize() {
      const box = canvas.getBoundingClientRect();
      view = { width: Math.max(1, box.width), height: Math.max(1, box.height) };
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      if (view.width * view.height * dpr * dpr > pixelBudget) {
        dpr = Math.max(1, Math.sqrt(pixelBudget / (view.width * view.height)));
      }
      canvas.width = Math.round(view.width * dpr);
      canvas.height = Math.round(view.height * dpr);
      layout();
      schedule();
    }

    // --- Pointer, star and flight ---------------------------------------------------------------
    const start = performance.now();
    const globeTurn = 1.7;
    const pointer = { x: 0, y: 0, strength: 0, targetX: 0, targetY: 0, last: -1e9 };
    const lean = { yaw: 0, pitch: 0, targetYaw: 0, targetPitch: 0, star: [0, 0]                     };
    let glow = 0;
    let impulse = 0;
    let attention = 0;
    let attending = 0;
    let warpStart                = null;
    let warpLength = 1600;
    let warpDone                      = null;
    let alive = true;
    let paused = false;
    let pending = false;
    let frameId = 0;

    function onPointer(event              ) {
      const box = canvas.getBoundingClientRect();
      const nx = ((event.clientX - box.left) / view.width) * 2 - 1;
      const ny = 1 - ((event.clientY - box.top) / view.height) * 2;
      pointer.targetX =
        (nx - camera.offset[0]) * tanHalfFov * (view.width / view.height) * camera.distance;
      pointer.targetY = (ny - camera.offset[1]) * tanHalfFov * camera.distance;
      pointer.last = performance.now();
      lean.targetYaw = nx * 0.1;
      lean.targetPitch = -ny * 0.05;
    }
    function onLost(event       ) {
      event.preventDefault();
      alive = false;
      options.onLost?.();
    }
    if (!still) {
      window.addEventListener('pointermove', onPointer, { passive: true });
      window.addEventListener('pointerdown', onPointer, { passive: true });
    }
    canvas.addEventListener('webglcontextlost', onLost);
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);

    /** One frame at a time: a still picture draws once per change, a moving one every frame. */
    function schedule() {
      if (pending || !alive || paused) {
        return;
      }
      pending = true;
      frameId = requestAnimationFrame((now) => {
        pending = false;
        frame(now);
      });
    }

    function frame(now        ) {
      if (!alive) {
        return;
      }
      const moving = !still || warpStart !== null;
      const clock = still ? stillTime : now / 1000;
      const time = still ? stillTime : (now - start) / 1000;
      const { segment, progress } = phaseAt(story, time);
      const warp = warpStart === null ? 0 : Math.min(1, (now - warpStart) / warpLength);
      if (moving) {
        const sinceTouch = now - pointer.last;
        const touched = sinceTouch < 1400 ? 1 : 0;
        pointer.x += (pointer.targetX - pointer.x) * 0.16;
        pointer.y += (pointer.targetY - pointer.y) * 0.16;
        pointer.strength += (touched - pointer.strength) * 0.07;
        lean.yaw += (lean.targetYaw - lean.yaw) * 0.04;
        lean.pitch += (lean.targetPitch - lean.pitch) * 0.04;
        camera = {
          distance: camera.distance + (aim.distance - camera.distance) * 0.07,
          offset: [
            camera.offset[0] + (aim.offset[0] - camera.offset[0]) * 0.07,
            camera.offset[1] + (aim.offset[1] - camera.offset[1]) * 0.07,
          ],
          dotScale: camera.dotScale + (aim.dotScale - camera.dotScale) * 0.07,
        };
      }
      const sway = still ? 0 : 1;
      const yaw = lean.yaw + 0.1 * Math.sin(clock * 0.23) * sway;
      const pitch = lean.pitch + 0.045 * Math.sin(clock * 0.19 + 1) * sway;
      const aspect = view.width / view.height;
      const field = starField(camera, view);

      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.disable(gl.BLEND);
      gl.useProgram(skyProgram);
      gl.bindBuffer(gl.ARRAY_BUFFER, triangle);
      gl.enableVertexAttribArray(trianglePosition);
      gl.vertexAttribPointer(trianglePosition, 2, gl.FLOAT, false, 0, 0);
      gl.uniform2f(sky.res, canvas.width, canvas.height);
      gl.uniform1f(sky.time, clock);
      gl.uniform1f(sky.warp, warp);
      gl.uniform2f(sky.centre, camera.offset[0] * 0.5 * aspect, camera.offset[1] * 0.5);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.disableVertexAttribArray(trianglePosition);

      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE);
      gl.useProgram(particlesProgram);
      for (const attribute of attributes) {
        if (attribute.location >= 0) {
          gl.bindBuffer(gl.ARRAY_BUFFER, attribute.buffer);
          gl.enableVertexAttribArray(attribute.location);
          gl.vertexAttribPointer(attribute.location, attribute.size, gl.FLOAT, false, 0, 0);
        }
      }
      const star = starPosition(story, time, clock, segment, progress);
      if (moving) {
        const dx = pointer.targetX - star[0];
        const dy = pointer.targetY - star[1];
        const reach = Math.sqrt(dx * dx + dy * dy) + 1e-6;
        const pull =
          pointer.strength * Math.min(0.16, reach * 0.35) * Math.exp((-reach * reach) / 2.4);
        lean.star[0] += ((dx / reach) * pull - lean.star[0]) * 0.05;
        lean.star[1] += ((dy / reach) * pull - lean.star[1]) * 0.05;
        glow += (pointer.strength * Math.exp((-reach * reach) / 0.4) - glow) * 0.07;
        attention += (attending - attention) * 0.05;
        impulse *= 0.9;
      }
      star[0] += lean.star[0];
      star[1] += lean.star[1];
      const starGlow = Math.min(1.6, glow + attention * 0.22 + impulse + warp * warp * 2.5);

      gl.uniformMatrix4fv(u.uVP, false, viewProjection(aspect, camera.distance, yaw, pitch));
      gl.uniformMatrix3fv(u.uTilt, false, galaxyTilt);
      gl.uniform3f(u.uStar, star[0], star[1], star[2]);
      gl.uniform3f(u.uPtr, pointer.x, pointer.y, pointer.strength * (1 - warp));
      gl.uniform1f(u.uGal, 0.4 + clock * 0.28);
      gl.uniform1f(u.uGlobe, globeTurn + clock * 0.55);
      gl.uniform1f(u.uT, clock);
      gl.uniform1f(u.uFrom, segment.from);
      gl.uniform1f(u.uTo, segment.to);
      gl.uniform1f(u.uP, progress);
      gl.uniform1f(u.uSpr, segment.spread);
      gl.uniform1f(u.uDl, segment.delaySlot);
      gl.uniform3f(u.uArc, segment.arc[0], segment.arc[1], segment.arc[2]);
      gl.uniform1f(u.uStarG, starGlow);
      gl.uniform1f(u.uPx, canvas.height / (2 * tanHalfFov));
      gl.uniform2f(u.uOff, camera.offset[0], camera.offset[1]);
      gl.uniform1f(u.uSz, camera.dotScale);
      gl.uniform2f(u.uAmbS, field.scale[0], field.scale[1]);
      gl.uniform1f(u.uAmbKeep, field.keep);
      gl.uniform1f(u.uFade, ease(time / 0.9));
      gl.uniform1f(u.uIn, 1 - Math.pow(1 - Math.min(1, time / 1.7), 3));
      gl.uniform1f(u.uDpr, dpr);
      gl.uniform1f(u.uStarA, ease((time - 0.5) / 0.9));
      gl.uniform1f(u.uMaxPt, maxPoint);
      gl.uniform1f(u.uWarp, warp);
      gl.uniform1f(u.uDist, camera.distance);
      gl.drawArrays(gl.POINTS, 0, particles.count);
      for (const attribute of attributes) {
        if (attribute.location >= 0) {
          gl.disableVertexAttribArray(attribute.location);
        }
      }

      if (warp >= 1 && warpDone !== null) {
        const done = warpDone;
        warpDone = null;
        done();
      }
      if (!still || (warpStart !== null && warp < 1)) {
        schedule();
      }
    }

    resize();

    return {
      setRegion(next) {
        region = next;
        layout();
        schedule();
      },
      pulse(strength) {
        impulse = Math.min(1.2, impulse + strength);
      },
      attend(on) {
        attending = on ? 1 : 0;
      },
      warp(milliseconds) {
        if (still) {
          return Promise.resolve();
        }
        warpLength = milliseconds;
        warpStart = performance.now();
        schedule();
        return new Promise((resolve) => {
          warpDone = resolve;
        });
      },
      pause() {
        paused = true;
        cancelAnimationFrame(frameId);
        pending = false;
      },
      resume() {
        if (!paused) {
          return;
        }
        paused = false;
        schedule();
      },
      destroy() {
        alive = false;
        cancelAnimationFrame(frameId);
        window.removeEventListener('pointermove', onPointer);
        window.removeEventListener('pointerdown', onPointer);
        canvas.removeEventListener('webglcontextlost', onLost);
        observer.disconnect();
        warpDone?.();
        gl.getExtension('WEBGL_lose_context')?.loseContext();
      },
    };
  }

  window.KisunoStage = { create: createParticleStage, pictureRegion: pictureRegion, frameCamera: frameCamera };
})();
