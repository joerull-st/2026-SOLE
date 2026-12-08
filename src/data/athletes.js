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


// interview cuts with the captions burned in, so no caption track overlay.
// Hosted on static.startribune.com (local copies in public/videos)
const VIDEO_BASE = "https://static.startribune.com/news/projects/all/2026-SOLE/videos/";
/** @param {string} slug */
const interview = (slug) => ({
  sources: [{ src: VIDEO_BASE + slug + ".mp4" }],
  parsedCaptions: [],
});

// same placeholder copy in every module until the write-ups come in
const loremDescription = [
  "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.",
  "Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.",
];

/**
 * @typedef {{
 *   name: string;
 *   sport: string;
 *   school: string;
 *   grade?: string;
 *   footwear: string; // "\n" marks a line break used on wide screens only
 *   footwearDescription: string[];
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
 *   video?: { sources: { src: string }[]; parsedCaptions?: { start: number; end: number; text: string }[] };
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
    footwearDescription: loremDescription,
    video: interview("maya-beumer"),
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
    footwearDescription: loremDescription,
    video: interview("kaydence-fjerstad"),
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
    footwear: "Adidas Crazyflight 6 Mid\nvolleyball shoes",
    footwearDescription: loremDescription,
    video: interview("reagan-rodberg"),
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
    footwear: "Way of Wade “Sunshine State”\nbasketball shoes",
    footwearDescription: loremDescription,
    video: interview("isley-ripperger"),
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
    footwearDescription: loremDescription,
    video: interview("jonathan-valvi"),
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
    footwearDescription: loremDescription,
    video: interview("tenley-updike"),
    // sampled from the portrait backdrop
    shoeTrim: 0.022, // gray band at the bottom of the frame
    accent: "#5b4688",
  },
];
