// Placeholder roster for the six studio athletes. Swap in real names, photos
// and Arc video data (`npm run resolve:video UUID`) as they come in.
// studio photos, hosted on static.startribune.com (local copies in src/assets/athletes)
const PHOTO_BASE = "https://static.startribune.com/news/projects/all/2026-SOLE/assets/";
const mayaBeumerPortrait = PHOTO_BASE + "maya-beumer-portrait-m6wSX5v9.jpg";
const mayaBeumerShoes = PHOTO_BASE + "maya-beumer-shoes-Ce3UZ00e.jpg";
const kaydenceFjerstadPortrait = PHOTO_BASE + "kaydence-fjerstad-portrait-BIGZbpat.jpg";
const kaydenceFjerstadShoes = PHOTO_BASE + "kaydence-fjerstad-shoes-BqWFumIF.jpg";
const isleyRippergerPortrait = PHOTO_BASE + "isley-ripperger-portrait-BJWLdS1c.jpg";
const isleyRippergerShoes = PHOTO_BASE + "isley-ripperger-shoes-BenxaaK_.jpg";
const reaganRodbergPortrait = PHOTO_BASE + "reagan-rodberg-portrait-DV1EKYp1.jpg";
const reaganRodbergShoes = PHOTO_BASE + "reagan-rodberg-shoes-BdCeZ51g.jpg";
const tenleyUpdikePortrait = PHOTO_BASE + "tenley-updike-portrait-B4k6MgyO.jpg";
const tenleyUpdikeShoes = PHOTO_BASE + "tenley-updike-shoes-Dg4ryXyF.jpg";
const jonathanValviPortrait = PHOTO_BASE + "jonathan-valvi-portrait-DivquYL-.jpg";
const jonathanValviShoes = PHOTO_BASE + "jonathan-valvi-shoes-CKZktx0M.jpg";


// 4:3 interview cuts with the captions burned in, on static.startribune.com:
// a desktop cut, and a mobile cut with larger captions
const VIDEO_BASE =
  "https://static.startribune.com/news/projects/all/2026-SOLE/SOA%20videos/SOA-";
/** @param {string} name the athlete's first name, as in the file names */
const interview = (name) => ({
  desktop: `${VIDEO_BASE}${name}-4x3-desktop.mp4`,
  mobile: `${VIDEO_BASE}${name}-4x3-mobile.mp4`,
});

/**
 * @typedef {{
 *   name: string;
 *   sport: string;
 *   school: string;
 *   grade?: string;
 *   footwear: string; // "\n" marks a line break, at every screen size
 *   footwearDescription: string[]; // "\n" in a paragraph marks a hand-set line break on wide screens only
 *   portrait?: string;
 *   portraitAlt?: string;
 *   portraitIndexPosition?: string; // crop of the portrait in the index grid; defaults to "50% 50%"
 *   shoe?: string;
 *   shoeAlt?: string;
 *   shoeIndexPosition?: string; // crop of the shoe photo in the index grid; defaults to "50% 85%"
 *   heroShoeFocus?: string; // "x% y%" center of the shoe within its photo, so the hero can center it
 *   portraitTrim?: number; // fraction of the portrait to hide at the bottom (e.g. a gray band in the source)
 *   shoeTrim?: number; // same, for the shoe photo
 *   heroShoeFocusWide?: string; // optional override of heroShoeFocus at 768px and up
 *   video?: { desktop: string; mobile: string }; // 4:3 cuts; mobile has larger captions
 *   accent: string;
 * }} Athlete
 */

/**
 * Inline style that zooms an image just enough, anchored at the top, to push
 * `trim` (a fraction of its height) out the bottom of its frame. Uses
 * `transform` so it stacks with Tailwind's `scale-*` hover utilities.
 * @param {number | undefined} trim
 */
export const trimStyle = (trim) =>
  trim ? `transform: scale(${1 / (1 - trim)}); transform-origin: 50% 0;` : "";

/** @type {Athlete[]} */
export const athletes = [
  {
    name: "Maya Beumer",
    portrait: mayaBeumerPortrait,
    portraitAlt: "Studio portrait of Maya Beumer",
    portraitIndexPosition: "50% 30%",
    shoe: mayaBeumerShoes,
    heroShoeFocus: "52% 44%",
    shoeAlt: "Maya Beumer’s footwear",
    sport: "Soccer",
    school: "Saint John’s Prep",
    grade: "Senior",
    footwear: "Nike soccer cleats",
    footwearDescription: [
      "Maya’s pink-and-white Nike cleats replaced an old pair that was literally falling apart. She added Victory insoles to help with speed and jumping as she continued her senior soccer season. The cleats became part of her pursuit of playing college soccer, a journey built on years of varsity experience, leadership and making important saves for her team.",
    ],
    // Maya's cuts went up under other names: the desktop one with spaces in
    // place of dashes, the mobile one as "web"
    video: {
      desktop: `${VIDEO_BASE.replace("SOA-", "SOA%20")}Maya%204x3%20desktop.mp4`,
      mobile: `${VIDEO_BASE}Maya-4x3-web.mp4`,
    },
    // sampled from the portrait backdrop
    accent: "#8f2f36",
  },
  {
    name: "Kaydence Fjerstad",
    portrait: kaydenceFjerstadPortrait,
    portraitAlt: "Studio portrait of Kaydence Fjerstad",
    portraitIndexPosition: "50% 75%",
    shoe: kaydenceFjerstadShoes,
    heroShoeFocus: "55% 55%",
    shoeAlt: "Kaydence Fjerstad’s footwear",
    shoeIndexPosition: "50% 90%",
    sport: "Volleyball",
    school: "Byron High School",
    grade: "Senior",
    footwear: "Nike volleyball shoes with\nbreast cancer awareness laces",
    footwearDescription: [
      "Kaydence bought the shoes with her own money and\n" +
        "later replaced the laces with breast cancer awareness\n" +
        "laces for her mom. Looking down reminded her who\n" +
        "she was playing for. She wore them during Byron’s\n" +
        "memorable run to the 2023 state tournament, where\n" +
        "the Bears finished third, and still keeps them\n" +
        "because they bring back memories of that season.",
    ],
    video: interview("Kaydence"),
    // sampled from the portrait backdrop
    shoeTrim: 0.03, // gray band at the bottom of the frame
    accent: "#8a6418",
  },
  {
    name: "Reagan Rodberg",
    portrait: reaganRodbergPortrait,
    portraitAlt: "Studio portrait of Reagan Rodberg",
    portraitIndexPosition: "50% 55%",
    shoe: reaganRodbergShoes,
    heroShoeFocus: "53% 50%",
    heroShoeFocusWide: "46% 50%", // centers the "For you Dad" writing on desktop
    shoeAlt: "Reagan Rodberg’s footwear",
    shoeIndexPosition: "50% 100%",
    sport: "Volleyball",
    school: "Proctor High School",
    grade: "Senior",
    footwear: "Adidas Crazyflight 6\nMid volleyball shoes",
    footwearDescription: [
      "After her father, Johnny, died in March 2026, Reagan turned her volleyball shoes into a way to carry him with her. She wrote “all for you dad” on one and “LLJ,” for “Live Like Johnny,” on the other. The messages remind her of her father’s constant advice to “work hard,” words she plans to carry onto future pairs.",
    ],
    video: interview("Reagan"),
    // sampled from the portrait backdrop
    accent: "#1a6654",
  },
  {
    name: "Isley Ripperger",
    portrait: isleyRippergerPortrait,
    portraitAlt: "Studio portrait of Isley Ripperger",
    portraitIndexPosition: "50% 60%",
    shoe: isleyRippergerShoes,
    heroShoeFocus: "49% 51%",
    shoeAlt: "Isley Ripperger’s footwear",
    shoeIndexPosition: "50% 90%",
    sport: "Basketball",
    school: "Willmar Senior High School",
    grade: "Senior",
    footwear: "Way of Wade “Sunshine\nState” basketball shoes",
    footwearDescription: [
      "Isley was wearing her colorful Way of Wade shoes when she tore her anterior cruciate ligament during Willmar’s home opener last season. What began as a painful reminder became a symbol of everything that followed: surgery, a physically and mentally draining recovery and the support she received along the way. The experience changed her perspective, teaching her to view sports as a gift rather than a chore.",
    ],
    video: interview("Isley"),
    // sampled from the portrait backdrop
    portraitTrim: 0.032, // gray band at the bottom of the frame
    accent: "#1f6b73",
  },
  {
    name: "Jonathan Valvi",
    portrait: jonathanValviPortrait,
    portraitAlt: "Studio portrait of Jonathan Valvi",
    portraitIndexPosition: "50% 55%",
    shoe: jonathanValviShoes,
    heroShoeFocus: "47% 46%",
    shoeAlt: "Jonathan Valvi’s footwear",
    shoeIndexPosition: "50% 90%",
    sport: "Soccer",
    school: "United Christian Academy",
    grade: "Sophomore",
    footwear: "Nike Air Zoom soccer cleats",
    footwearDescription: [
      "Jonathan’s soccer cleats represent two important parts of his journey: his relationship with his older brother and his faith. His brother introduced him to soccer and assisted on both of Jonathan’s varsity goals as a freshman. When the brothers each got elite boots, the shoes became another symbol of their bond. Jonathan’s left cleat also carries the words “Trust in God.”",
    ],
    video: interview("Jonathan"),
    // sampled from the portrait backdrop
    accent: "#3a4a7a",
  },
  {
    name: "Tenley Updike",
    portrait: tenleyUpdikePortrait,
    portraitAlt: "Studio portrait of Tenley Updike",
    portraitIndexPosition: "50% 70%",
    shoe: tenleyUpdikeShoes,
    heroShoeFocus: "46% 33%",
    shoeAlt: "Tenley Updike’s footwear",
    shoeIndexPosition: "50% 50%",
    sport: "Dance",
    school: "Northfield High School",
    grade: "Freshman",
    footwear: "Dance turners",
    footwearDescription: [
      "Tenley keeps her old dance turners attached to her backpack because each pair represents a different stage of her dance journey. One includes competition placements and a date, reminders of the work behind those accomplishments. Together, the shoes represent the confidence she has gained, the memories and teammates she has collected and her growing desire to help younger dancers find confidence, too.",
    ],
    video: interview("Tenley"),
    // sampled from the portrait backdrop
    shoeTrim: 0.022, // gray band at the bottom of the frame
    accent: "#5b4688",
  },
];

// Story order, shared by the hero wall (left to right), the index nav and
// the athlete bands, so all three always match. Picked for the most color
// contrast between neighboring bands: every adjacent pair is warm next to
// cool or far apart in hue, so the close pairs (Reagan's green / Isley's
// teal, Jonathan's navy / Tenley's purple) never touch.
const STORY_ORDER = [
  "Isley Ripperger",
  "Maya Beumer",
  "Reagan Rodberg",
  "Tenley Updike",
  "Kaydence Fjerstad",
  "Jonathan Valvi",
];

/** @type {Athlete[]} */
export const storyAthletes = STORY_ORDER.map((name) => {
  const athlete = athletes.find((a) => a.name === name);
  if (!athlete) throw new Error(`STORY_ORDER: no athlete named ${name}`);
  return athlete;
});
