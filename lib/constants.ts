import { Round } from "./types";

export const PLACEMENT_PAYOUTS = [
  175, 150, 125, 110, 105, 100, 95, 90, 85, 80, 75, 70, 65, 60, 55, 50,
];

export const CTP_PAYOUT: Record<3 | 4 | 5, number> = {
  3: 10,
  4: 5,
  5: 5,
};

export const INITIAL_ROUNDS_2026: Round[] = [
  {
    id: "r1",
    date: "2026-07-16",
    course: "The Tribute",
    firstTee: "8:18am",
    scorecardUrl: "https://otsegoclub.com/golf/",
    whiteYards: 6596,
    courseRating: 71.9,
    slopeRating: 130,
    pars: [4,4,4,5,4,3,5,4,3,4,5,4,3,4,4,5,3,4],
    resortName: "Otsego Club",
  },
  {
    id: "r2",
    date: "2026-07-16",
    course: "The Classic",
    firstTee: "3:10pm",
    scorecardUrl: "https://otsegoclub.com/golf/",
    whiteYards: 6267,
    courseRating: 69.5,
    slopeRating: 128,
    pars: [5,4,4,5,3,4,3,4,4,4,5,4,4,5,3,4,3,4],
    resortName: "Otsego Club",
  },
  {
    id: "r3",
    date: "2026-07-17",
    course: "The Loon",
    firstTee: "8:00am",
    scorecardUrl: "https://www.loongolfresort.com/_files/ugd/e7f752_e01ef93c646747838720923512d98171.pdf",
    whiteYards: 6367,
    courseRating: 70.5,
    slopeRating: 134,
    pars: [4,3,5,3,5,4,4,5,3,4,5,3,5,3,4,4,4,4],
    resortName: "The Loon Golf Resort",
  },
  {
    id: "r4",
    date: "2026-07-17",
    course: "The Ridge",
    firstTee: "2:00pm",
    scorecardUrl: "https://www.loongolfresort.com/ridge-golf-course",
    whiteYards: 5842,
    courseRating: 69.0,
    slopeRating: 128,
    pars: [4,3,5,4,4,4,4,3,5,3,5,4,3,4,5,4,3,4],
    resortName: "The Loon Golf Resort",
  },
  {
    id: "r5",
    date: "2026-07-18",
    course: "Michaywe Pines",
    firstTee: "10:00am",
    scorecardUrl: "https://course.bluegolf.com/bluegolf/course/course/michyawepines/detailedscorecard.htm",
    whiteYards: 6078,
    courseRating: 69.9,
    slopeRating: 127,
    pars: [4,5,3,4,4,4,3,4,5,4,3,4,4,5,4,3,5,4],
    resortName: "Michaywé",
  },
  {
    id: "r6",
    date: "2026-07-18",
    course: "Michaywe Pines",
    firstTee: "3:50pm",
    scorecardUrl: "https://course.bluegolf.com/bluegolf/course/course/michyawepines/detailedscorecard.htm",
    whiteYards: 6078,
    courseRating: 69.9,
    slopeRating: 127,
    pars: [4,5,3,4,4,4,3,4,5,4,3,4,4,5,4,3,5,4],
    resortName: "Michaywé",
  },
];

export const DEFAULT_YEAR = "2026";

export function getPayoutForPar(par: 3 | 4 | 5): number {
  return CTP_PAYOUT[par];
}
