/**
 * LAYER B — Situation/occasion archetypes.
 * Each situation maps to outfit archetypes, dress code and weather rules.
 * Used by the Recommendation Agent to compose complete looks and gift ideas.
 */
export type OccasionId =
  | "first_date"
  | "dinner_date"
  | "college_fest"
  | "job_interview"
  | "wedding_sangeet"
  | "festival"
  | "gym"
  | "trek"
  | "monsoon"
  | "travel"
  | "exam_week"
  | "family_function"
  | "casual_weekend";

export interface OccasionProfile {
  id: OccasionId;
  label: string;
  dressCode: string;
  archetype: string;
  slots: Array<"top" | "bottom" | "footwear" | "accessory" | "grooming" | "full-look">;
  weatherRule?: string;
  giftEligible: boolean;
  clarifyingQuestions: string[];
  budgetBand: [number, number];
}

export const OCCASIONS: Record<OccasionId, OccasionProfile> = {
  first_date: {
    id: "first_date",
    label: "First date",
    dressCode: "smart-casual, clean, warm",
    archetype: "Effortless smart-casual",
    slots: ["top", "bottom", "footwear", "accessory", "grooming"],
    giftEligible: true,
    clarifyingQuestions: ["Day or night?", "Casual bar or fine-dining?", "Your budget for the look?"],
    budgetBand: [800, 2500],
  },
  dinner_date: {
    id: "dinner_date",
    label: "Dinner date",
    dressCode: "elevated casual / semi-formal",
    archetype: "Polished evening",
    slots: ["top", "bottom", "footwear", "accessory", "grooming"],
    giftEligible: true,
    clarifyingQuestions: ["Is it a special occasion?", "Fancy or cosy restaurant?"],
    budgetBand: [1200, 3500],
  },
  college_fest: {
    id: "college_fest",
    label: "College fest",
    dressCode: "streetwear, bold",
    archetype: "Statement streetwear",
    slots: ["top", "bottom", "footwear", "accessory"],
    giftEligible: false,
    clarifyingQuestions: ["Day fest or night concert?", "Go bold or casual?"],
    budgetBand: [700, 1600],
  },
  job_interview: {
    id: "job_interview",
    label: "Job interview",
    dressCode: "formal, conservative",
    archetype: "Sharp formal",
    slots: ["top", "bottom", "footwear", "accessory", "grooming"],
    giftEligible: false,
    clarifyingQuestions: ["Field: corporate, startup or creative?", "Your industry code?"],
    budgetBand: [1500, 4000],
  },
  wedding_sangeet: {
    id: "wedding_sangeet",
    label: "Wedding / sangeet",
    dressCode: "festive, ethnic",
    archetype: "Festive ethnic",
    slots: ["top", "bottom", "footwear", "accessory", "grooming"],
    giftEligible: true,
    clarifyingQuestions: ["Whose wedding? (yours, friend, family)", "Ethnic or fusion?"],
    budgetBand: [1500, 5000],
  },
  festival: {
    id: "festival",
    label: "Festival (Diwali/Eid/Puja/Onam)",
    dressCode: "traditional with seasonal colour",
    archetype: "Festive traditional",
    slots: ["top", "bottom", "footwear", "accessory"],
    giftEligible: true,
    clarifyingQuestions: ["Which festival?", "Family dinner or friend circle?"],
    budgetBand: [1200, 4500],
  },
  gym: {
    id: "gym",
    label: "Gym",
    dressCode: "athleisure, breathable",
    archetype: "Performance athleisure",
    slots: ["top", "bottom", "footwear", "accessory"],
    giftEligible: false,
    clarifyingQuestions: ["Strength, cardio or yoga focus?"],
    budgetBand: [500, 1800],
  },
  trek: {
    id: "trek",
    label: "Trek",
    dressCode: "functional, waterproof",
    archetype: "Trail-ready gear",
    slots: ["top", "bottom", "footwear", "accessory"],
    giftEligible: false,
    clarifyingQuestions: ["Hill station or monsoon trek?", "Difficulty level?"],
    budgetBand: [800, 3000],
  },
  monsoon: {
    id: "monsoon",
    label: "Monsoon",
    dressCode: "waterproof, quick-dry",
    archetype: "Rain-ready essentials",
    slots: ["footwear", "top", "accessory"],
    giftEligible: false,
    weatherRule: "prioritise waterproof/quick-dry",
    clarifyingQuestions: ["Commute-heavy or casual?", "Prefer boots or shoes?"],
    budgetBand: [400, 1500],
  },
  travel: {
    id: "travel",
    label: "Travel",
    dressCode: "comfort, packable",
    archetype: "Grab-and-go travel",
    slots: ["top", "bottom", "footwear", "accessory"],
    giftEligible: false,
    clarifyingQuestions: ["Weekend or long haul?", "Climate at the destination?"],
    budgetBand: [900, 2500],
  },
  exam_week: {
    id: "exam_week",
    label: "Exam week",
    dressCode: "comfy, neutral",
    archetype: "Comfort-first study wear",
    slots: ["top", "bottom", "footwear"],
    giftEligible: true, // self-care / snacks
    clarifyingQuestions: ["Prefer loungewear or light casual?"],
    budgetBand: [300, 900],
  },
  family_function: {
    id: "family_function",
    label: "Family function",
    dressCode: "respectful, festive-elegant",
    archetype: "Family-appropriate elegant",
    slots: ["top", "bottom", "footwear", "accessory"],
    giftEligible: true,
    clarifyingQuestions: ["Day event or evening?", "Ethnic or western?"],
    budgetBand: [1000, 3000],
  },
  casual_weekend: {
    id: "casual_weekend",
    label: "Casual weekend",
    dressCode: "relaxed, easy",
    archetype: "Weekend off-duty",
    slots: ["top", "bottom", "footwear", "accessory"],
    giftEligible: false,
    clarifyingQuestions: ["Lounging or plans out?", "Warm or cold weather?"],
    budgetBand: [500, 1500],
  },
};

export function getOccasion(id: string): OccasionProfile | undefined {
  return OCCASIONS[id as OccasionId];
}

export const OCCASION_IDS = Object.keys(OCCASIONS) as OccasionId[];
