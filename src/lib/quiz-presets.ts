import { QuizQuestion } from "@/types/website";

export const READYMADE_QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: "q1",
    question: "Who said 'I love you' (or confessed feelings) first?",
    options: ["Definitely Me", "Definitely You", "We said it together", "Still debating this!"],
    correctIndex: 0,
    reaction: "And honestly, best decision ever!",
  },
  {
    id: "q2",
    question: "Who says 'Sorry' first after a silly fight?",
    options: ["Me, always!", "You, every time", "Whoever misses first", "Food fixes it for us"],
    correctIndex: 0,
    reaction: "Peace > ego, always!",
  },
  {
    id: "q3",
    question: "Who takes way longer to get ready before a date?",
    options: ["Me", "You (100%!)", "Both of us", "We are always early"],
    correctIndex: 1,
    reaction: "Worth every extra minute though!",
  },
  {
    id: "q4",
    question: "What is my go-to midnight craving?",
    options: ["Maggi / Street food", "Ice cream / Chocolate", "Momos / Fries", "Hot Chai & Snacks"],
    correctIndex: 1,
    reaction: "Never say no to a midnight treat!",
  },
  {
    id: "q5",
    question: "Who falls asleep first on late-night phone calls?",
    options: ["Me", "You", "We both pass out", "We talk till sunrise"],
    correctIndex: 1,
    reaction: "Hearing your sleepy voice is the cutest.",
  },
  {
    id: "q6",
    question: "Where did we have our very first proper date?",
    options: ["A cosy cafe", "Movie theatre", "Long drive / walk", "College / Office hangout"],
    correctIndex: 0,
    reaction: "I still remember what you wore that day!",
  },
  {
    id: "q7",
    question: "Who gets jealous faster (even if they hide it)?",
    options: ["Me", "You", "Both equally!", "Neither of us"],
    correctIndex: 1,
    reaction: "Cute little possessive moments!",
  },
  {
    id: "q8",
    question: "Who sends more reels & memes on Instagram?",
    options: ["Me (50 a day)", "You (non-stop!)", "Equal reel spam", "Neither"],
    correctIndex: 0,
    reaction: "Our DMs are 90% reels and 10% 'Miss you'.",
  },
  {
    id: "q9",
    question: "What is my favourite way to spend a weekend with you?",
    options: ["Long drive with music", "Cuddled up watching movies", "Cafe hopping & photos", "Street food date"],
    correctIndex: 0,
    reaction: "Anywhere with you feels like a mini vacation.",
  },
  {
    id: "q10",
    question: "Who is the better photographer in our relationship?",
    options: ["Me (obviously)", "You (total pro)", "We take 100 takes each", "Selfie timer saves us"],
    correctIndex: 0,
    reaction: "50 clicks just to get 1 candid!",
  },
  {
    id: "q11",
    question: "What makes me smile instantly when I'm stressed?",
    options: ["A tight hug from you", "Your voice note / call", "Surprise chai or dessert", "All of the above"],
    correctIndex: 3,
    reaction: "You're my instant mood-lifter.",
  },
  {
    id: "q12",
    question: "Who remembers more anniversary & milestone dates?",
    options: ["Me", "You", "Google Calendar!", "Both of us"],
    correctIndex: 0,
    reaction: "Every little date with you is special.",
  },
  {
    id: "q13",
    question: "What would I order for us at a cafe?",
    options: ["Cold coffee & fries", "Hot cappuccino & brownie", "Iced tea & pasta", "Chai & bun maska"],
    correctIndex: 0,
    reaction: "You know my comfort order!",
  },
  {
    id: "q14",
    question: "Who is more dramatic when hungry ('hangry')?",
    options: ["Me", "You", "Both of us!", "Never hangry"],
    correctIndex: 1,
    reaction: "Emergency snacks are mandatory!",
  },
  {
    id: "q15",
    question: "Who always asks 'Reached safely?' after we meet?",
    options: ["Me", "You", "Both at the same time", "Always on live location"],
    correctIndex: 0,
    reaction: "Because getting home safe matters most.",
  },
  {
    id: "q16",
    question: "What is our dream trip together?",
    options: ["Mountains & snow", "Beach sunset getaway", "Udaipur / Heritage palace", "International trip"],
    correctIndex: 0,
    reaction: "Packing bags soon!",
  },
  {
    id: "q17",
    question: "Who steals the blanket or hoodie more?",
    options: ["Me", "You (hoodie thief!)", "Both", "We share nicely"],
    correctIndex: 1,
    reaction: "My hoodie looks better on you anyway.",
  },
  {
    id: "q18",
    question: "What's the first thing I notice about you every time we meet?",
    options: ["Your smile", "Your eyes", "Your perfume", "Your whole vibe"],
    correctIndex: 0,
    reaction: "Gets me every single time.",
  },
  {
    id: "q19",
    question: "Who overthinks text replies more?",
    options: ["Me", "You", "Both of us", "We call instead"],
    correctIndex: 0,
    reaction: "One 'hmm' starts an investigation!",
  },
  {
    id: "q20",
    question: "How long am I keeping you in my life?",
    options: ["Forever & always", "Next 100 birthdays", "Until we're old & cute", "All of the above ❤️"],
    correctIndex: 3,
    reaction: "Locked in forever!",
  },
];

export function getQuizScoreBadge(percent: number): {
  title: string;
  subtitle: string;
  emoji: string;
} {
  if (percent >= 90) {
    return {
      title: "Certified Soulmates",
      subtitle: "You two practically share one brain & one heart!",
      emoji: "💖",
    };
  }
  if (percent >= 70) {
    return {
      title: "Practically Mind Readers",
      subtitle: "You know each other better than anyone else!",
      emoji: "✨",
    };
  }
  if (percent >= 50) {
    return {
      title: "Cute & Growing Closer",
      subtitle: "Great score — and a perfect excuse for more dates!",
      emoji: "🥰",
    };
  }
  return {
    title: "Time for a Chai Date!",
    subtitle: "Looks like you owe your partner a long walk & catch-up!",
    emoji: "☕",
  };
}
