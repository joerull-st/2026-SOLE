// Placeholder roster for the six studio athletes. Swap in real names, photos
// and Arc video data (`npm run resolve:video UUID`) as they come in.
import videos from "./videos.json";
// studio photos, resized to 1200px wide from the originals
import mayaBeumerPortrait from "../assets/athletes/maya-beumer-portrait.jpg";
import mayaBeumerShoes from "../assets/athletes/maya-beumer-shoes.jpg";
import kaydenceFjerstadPortrait from "../assets/athletes/kaydence-fjerstad-portrait.jpg";
import kaydenceFjerstadShoes from "../assets/athletes/kaydence-fjerstad-shoes.jpg";
import isleyRippergerPortrait from "../assets/athletes/isley-ripperger-portrait.jpg";
import isleyRippergerShoes from "../assets/athletes/isley-ripperger-shoes.jpg";
import reaganRodbergPortrait from "../assets/athletes/reagan-rodberg-portrait.jpg";
import reaganRodbergShoes from "../assets/athletes/reagan-rodberg-shoes.jpg";
import tenleyUpdikePortrait from "../assets/athletes/tenley-updike-portrait.jpg";
import tenleyUpdikeShoes from "../assets/athletes/tenley-updike-shoes.jpg";
import jonathanValviPortrait from "../assets/athletes/jonathan-valvi-portrait.jpg";
import jonathanValviShoes from "../assets/athletes/jonathan-valvi-shoes.jpg";

const sampleVideo = videos[0];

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
 *   video?: typeof sampleVideo;
 *   accent: string;
 * }} Athlete
 */

/** @type {Athlete[]} */
export const athletes = [
  {
    name: "Maya Beumer",
    portrait: mayaBeumerPortrait,
    portraitAlt: "Studio portrait of Maya Beumer",
    portraitIndexPosition: "50% 30%",
    shoe: mayaBeumerShoes,
    shoeAlt: "Maya Beumer’s footwear",
    sport: "Soccer",
    school: "Saint John’s Prep",
    grade: "Senior",
    footwear: "Nike soccer cleats",
    footwearDescription: loremDescription,
    video: sampleVideo,
    // sampled from the portrait backdrop
    accent: "#8f2f36",
  },
  {
    name: "Kaydence Fjerstad",
    portrait: kaydenceFjerstadPortrait,
    portraitAlt: "Studio portrait of Kaydence Fjerstad",
    portraitIndexPosition: "50% 75%",
    shoe: kaydenceFjerstadShoes,
    shoeAlt: "Kaydence Fjerstad’s footwear",
    shoeIndexPosition: "50% 90%",
    sport: "Volleyball",
    school: "Byron High School",
    grade: "Senior",
    footwear: "Nike volleyball shoes with\nbreast cancer awareness laces",
    footwearDescription: loremDescription,
    video: sampleVideo,
    // sampled from the portrait backdrop
    accent: "#8a6418",
  },
  {
    name: "Isley Ripperger",
    portrait: isleyRippergerPortrait,
    portraitAlt: "Studio portrait of Isley Ripperger",
    portraitIndexPosition: "50% 60%",
    shoe: isleyRippergerShoes,
    shoeAlt: "Isley Ripperger’s footwear",
    shoeIndexPosition: "50% 90%",
    sport: "Basketball",
    school: "Willmar Senior High School",
    grade: "Senior",
    footwear: "Way of Wade “Sunshine State”\nbasketball shoes",
    footwearDescription: loremDescription,
    video: sampleVideo,
    // sampled from the portrait backdrop
    accent: "#1f6b73",
  },
  {
    name: "Reagan Rodberg",
    portrait: reaganRodbergPortrait,
    portraitAlt: "Studio portrait of Reagan Rodberg",
    portraitIndexPosition: "50% 55%",
    shoe: reaganRodbergShoes,
    shoeAlt: "Reagan Rodberg’s footwear",
    shoeIndexPosition: "50% 100%",
    sport: "Volleyball",
    school: "Proctor High School",
    grade: "Senior",
    footwear: "Adidas Crazyflight 6 Mid\nvolleyball shoes",
    footwearDescription: loremDescription,
    video: sampleVideo,
    // sampled from the portrait backdrop
    accent: "#1a6654",
  },
  {
    name: "Tenley Updike",
    portrait: tenleyUpdikePortrait,
    portraitAlt: "Studio portrait of Tenley Updike",
    portraitIndexPosition: "50% 70%",
    shoe: tenleyUpdikeShoes,
    shoeAlt: "Tenley Updike’s footwear",
    shoeIndexPosition: "50% 50%",
    sport: "Dance",
    school: "Northfield High School",
    grade: "Freshman",
    footwear: "Dance turners",
    footwearDescription: loremDescription,
    video: sampleVideo,
    // sampled from the portrait backdrop
    accent: "#5b4688",
  },
  {
    name: "Jonathan Valvi",
    portrait: jonathanValviPortrait,
    portraitAlt: "Studio portrait of Jonathan Valvi",
    portraitIndexPosition: "50% 55%",
    shoe: jonathanValviShoes,
    shoeAlt: "Jonathan Valvi’s footwear",
    shoeIndexPosition: "50% 90%",
    sport: "Soccer",
    school: "United Christian Academy",
    grade: "Sophomore",
    footwear: "Nike Air Zoom soccer cleats",
    footwearDescription: loremDescription,
    video: sampleVideo,
    // sampled from the portrait backdrop
    accent: "#3a4a7a",
  },
];
