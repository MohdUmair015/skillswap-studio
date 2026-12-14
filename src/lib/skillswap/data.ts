import type {
  AppState,
  Booking,
  Category,
  Duration,
  LedgerEntry,
  Level,
  Member,
  Rating,
  SkillOffer,
} from "./types";

export const MEMBERS: Member[] = [
  {
    id: "maya",
    name: "Maya Chen",
    initials: "MC",
    role: "Product designer & curious coder",
    color: "peach",
    interests: ["Design", "Programming", "Photography"],
  },
  {
    id: "zoya",
    name: "Zoya Rahman",
    initials: "ZR",
    role: "UX researcher & public speaker",
    color: "lavender",
    interests: ["Design", "Personal Growth"],
  },
  {
    id: "leo",
    name: "Leo Martins",
    initials: "LM",
    role: "Musician & web developer",
    color: "lime",
    interests: ["Music", "Programming"],
  },
  {
    id: "hana",
    name: "Hana Sato",
    initials: "HS",
    role: "Photographer & language lover",
    color: "peach",
    interests: ["Languages", "Photography"],
  },
  {
    id: "arjun",
    name: "Arjun Mehta",
    initials: "AM",
    role: "Math tutor & data explorer",
    color: "lavender",
    interests: ["Academics", "Productivity"],
  },
  {
    id: "sofia",
    name: "Sofia Rossi",
    initials: "SR",
    role: "Illustrator & productivity coach",
    color: "lime",
    interests: ["Design", "Productivity"],
  },
  {
    id: "noah",
    name: "Noah Williams",
    initials: "NW",
    role: "New member & lifelong beginner",
    color: "peach",
    interests: ["Music", "Languages"],
  },
];

type OfferSeed = [string, string, string, Category, Level, Duration, number, string, number[]];
const OFFER_SEEDS: OfferSeed[] = [
  [
    "python",
    "leo",
    "Python Fundamentals",
    "Programming",
    "Beginner",
    60,
    3,
    "Build a friendly foundation in Python through small, useful programs.",
    [1, 3, 5],
  ],
  [
    "java",
    "arjun",
    "Java Programming",
    "Programming",
    "Intermediate",
    60,
    4,
    "Understand objects, collections and clean Java architecture by pairing.",
    [1, 2, 4],
  ],
  [
    "web",
    "leo",
    "Creative Web Development",
    "Programming",
    "Intermediate",
    60,
    4,
    "Turn an idea into an expressive, responsive web page with modern CSS.",
    [2, 4, 6],
  ],
  [
    "uiux",
    "zoya",
    "UI/UX Design Critique",
    "Design",
    "Intermediate",
    60,
    3,
    "Bring a screen or portfolio piece and leave with a clearer design direction.",
    [1, 3, 5],
  ],
  [
    "figma",
    "zoya",
    "Figma Essentials",
    "Design",
    "Beginner",
    30,
    2,
    "Frames, components and auto-layout — learn the essentials without the overwhelm.",
    [2, 3, 6],
  ],
  [
    "graphic",
    "sofia",
    "Graphic Design Systems",
    "Design",
    "Advanced",
    60,
    5,
    "Compose a flexible visual identity with type, colour and meaningful constraints.",
    [1, 4, 6],
  ],
  [
    "guitar",
    "leo",
    "Acoustic Guitar First Chords",
    "Music",
    "Beginner",
    30,
    2,
    "Play your first song with relaxed technique and a practice plan that sticks.",
    [1, 2, 5],
  ],
  [
    "production",
    "leo",
    "Music Production Basics",
    "Music",
    "Intermediate",
    60,
    4,
    "Shape a beat, bassline and arrangement from a blank project.",
    [2, 4, 5],
  ],
  [
    "japanese",
    "hana",
    "Spoken Japanese",
    "Languages",
    "Beginner",
    30,
    2,
    "Practise warm, practical introductions and everyday Japanese conversation.",
    [1, 3, 4],
  ],
  [
    "english",
    "hana",
    "Conversational English",
    "Languages",
    "Intermediate",
    30,
    1,
    "Build speaking confidence through relaxed, guided conversation.",
    [2, 3, 6],
  ],
  [
    "photography",
    "hana",
    "Photography Essentials",
    "Photography",
    "Beginner",
    60,
    2,
    "Use light, composition and manual settings to make intentional photographs.",
    [1, 4, 6],
  ],
  [
    "video",
    "hana",
    "Video Editing Rhythm",
    "Photography",
    "Intermediate",
    60,
    3,
    "Find the pace of your story through clean cuts, sound and thoughtful sequencing.",
    [2, 3, 5],
  ],
  [
    "calculus",
    "arjun",
    "Calculus Fundamentals",
    "Academics",
    "Intermediate",
    60,
    3,
    "Make derivatives and limits click with visual explanations and worked problems.",
    [1, 2, 4],
  ],
  [
    "data",
    "arjun",
    "Data Structures, Clearly",
    "Academics",
    "Advanced",
    60,
    5,
    "Reason about trees, graphs and complexity through live problem solving.",
    [2, 5, 6],
  ],
  [
    "excel",
    "maya",
    "Excel Productivity Sprint",
    "Productivity",
    "Beginner",
    30,
    2,
    "Clean data faster with formulas, shortcuts and reusable worksheet patterns.",
    [1, 3, 6],
  ],
  [
    "time",
    "sofia",
    "Time Management Reset",
    "Productivity",
    "Beginner",
    30,
    1,
    "Design a realistic weekly rhythm around your actual energy and commitments.",
    [2, 4, 5],
  ],
  [
    "speaking",
    "zoya",
    "Public Speaking Lab",
    "Personal Growth",
    "Intermediate",
    60,
    3,
    "Turn presentation nerves into a clear, confident and memorable talk.",
    [1, 3, 5],
  ],
  [
    "illustration",
    "sofia",
    "Digital Illustration",
    "Design",
    "Intermediate",
    60,
    3,
    "Build a small editorial illustration with shape, texture and expressive colour.",
    [1, 2, 3],
  ],
  [
    "portfolio",
    "maya",
    "Portfolio Storytelling",
    "Design",
    "Advanced",
    60,
    5,
    "Shape your projects into concise case studies people want to read.",
    [2, 4, 6],
  ],
  [
    "focus",
    "sofia",
    "Deep Focus for Students",
    "Personal Growth",
    "Beginner",
    30,
    1,
    "Create a gentle focus ritual and make distraction easier to notice.",
    [1, 2, 4],
  ],
];

function atHour(now: Date, dayOffset: number, hour: number, minute = 0): string {
  const date = new Date(now);
  date.setDate(date.getDate() + dayOffset);
  date.setHours(hour, minute, 0, 0);
  return date.toISOString();
}

export function createSeedState(now = new Date()): AppState {
  const createdAt = atHour(now, -9, 9);
  const offers: SkillOffer[] = OFFER_SEEDS.map((seed, index) => {
    const [slug, mentorId, title, category, level, duration, cost, description, days] = seed;
    return {
      id: `offer-${slug}`,
      mentorId,
      title,
      category,
      level,
      duration,
      cost,
      description,
      createdAt,
      slots: days.map((day, slotIndex) => ({
        id: `slot-${slug}-${slotIndex + 1}`,
        offerId: `offer-${slug}`,
        start: atHour(now, day, 10 + ((index + slotIndex * 2) % 8), slotIndex % 2 ? 30 : 0),
      })),
    };
  });

  const bookings: Booking[] = [];
  const ledger: LedgerEntry[] = [];
  const ratings: Rating[] = [];
  let sequence = 1;

  function seedBooking(
    offerId: string,
    slotIndex: number,
    learnerId: string,
    startOverride: string | undefined,
    status: Booking["status"] = "Booked",
    rating?: number,
  ) {
    const offer = offers.find((item) => item.id === offerId);
    const slot = offer?.slots[slotIndex];
    if (!offer || !slot) return;
    const id = `SK-DEMO-${String(sequence++).padStart(3, "0")}`;
    const start = startOverride ?? slot.start;
    // Historical sessions get their own slot. Never occupy an unrelated future time.
    const slotId = startOverride ? "slot-" + id : slot.id;
    if (startOverride) offer.slots.push({ id: slotId, start, offerId });
    const end = new Date(Date.parse(start) + offer.duration * 60000).toISOString();
    const placed = new Date(
      Math.min(Date.parse(start) - 86400000, now.getTime() - 3600000) + sequence * 1000,
    ).toISOString();
    const cancelled = new Date(now.getTime() - 1800000).toISOString();
    bookings.push({
      id,
      offerId,
      slotId,
      learnerId,
      mentorId: offer.mentorId,
      start,
      duration: offer.duration,
      cost: offer.cost,
      status,
      createdAt: placed,
      ...(status === "Cancelled" ? { cancelledAt: cancelled } : {}),
      ...(status === "Completed" ? { completedAt: end } : {}),
    });
    ledger.push({
      id: `TX-${id}-B`,
      memberId: learnerId,
      bookingId: id,
      offerId,
      type: "Booking",
      amount: -offer.cost,
      createdAt: placed,
    });
    if (status === "Completed") {
      ledger.push({
        id: `TX-${id}-E`,
        memberId: offer.mentorId,
        bookingId: id,
        offerId,
        type: "Earning",
        amount: offer.cost,
        createdAt: end,
      });
    }
    if (status === "Cancelled") {
      ledger.push({
        id: `TX-${id}-R`,
        memberId: learnerId,
        bookingId: id,
        offerId,
        type: "Refund",
        amount: offer.cost,
        createdAt: cancelled,
      });
    }
    if (rating && status === "Completed") {
      ratings.push({
        id: `RT-${id}`,
        bookingId: id,
        offerId,
        learnerId,
        value: rating,
        createdAt: end,
      });
    }
  }

  // Maya: three active sessions, one completed unrated, one rated, one refunded.
  seedBooking("offer-python", 0, "maya", undefined);
  seedBooking("offer-guitar", 0, "maya", undefined);
  seedBooking("offer-calculus", 0, "maya", undefined);
  seedBooking("offer-uiux", 0, "maya", atHour(now, -2, 16), "Completed");
  seedBooking("offer-photography", 0, "maya", atHour(now, -3, 16), "Completed", 5);
  seedBooking("offer-speaking", 0, "maya", undefined, "Cancelled");
  // Completed teaching sessions give Maya real earnings and keep her balance positive.
  seedBooking("offer-excel", 0, "arjun", atHour(now, -1, 9), "Completed", 4);
  seedBooking("offer-portfolio", 0, "leo", atHour(now, -2, 10), "Completed", 5);

  // Zoya can demonstrate completion after the actual start time.
  seedBooking("offer-figma", 0, "arjun", new Date(now.getTime() - 3600000).toISOString(), "Booked");
  // Zoya also has a near-term cancellation demonstrating the rounded half refund.
  seedBooking("offer-video", 0, "zoya", new Date(now.getTime() + 3600000).toISOString(), "Booked");

  // Every slot of Digital Illustration is genuinely occupied.
  seedBooking("offer-illustration", 0, "leo", undefined);
  seedBooking("offer-illustration", 1, "hana", undefined);
  seedBooking("offer-illustration", 2, "arjun", undefined);

  // Historical completed sessions produce meaningful mentor leaderboard positions.
  seedBooking("offer-japanese", 0, "sofia", atHour(now, -4, 11), "Completed", 5);
  seedBooking("offer-java", 1, "sofia", atHour(now, -2, 13), "Completed", 4);
  seedBooking("offer-web", 1, "sofia", atHour(now, -3, 13), "Completed", 4);
  seedBooking("offer-english", 0, "leo", atHour(now, -3, 12), "Completed", 4);
  seedBooking("offer-web", 0, "hana", atHour(now, -5, 15), "Completed", 5);
  seedBooking("offer-java", 0, "zoya", atHour(now, -4, 14), "Completed", 4);

  ledger.sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  const favourites: Record<string, string[]> = Object.fromEntries(
    MEMBERS.map((member) => [member.id, []]),
  );
  favourites["maya"] = ["offer-figma", "offer-japanese"];
  favourites["zoya"] = ["offer-web"];

  return {
    members: MEMBERS,
    offers,
    bookings,
    ledger,
    ratings,
    favourites,
    currentMemberId: "noah",
    theme: "light",
    introDismissed: false,
  };
}
