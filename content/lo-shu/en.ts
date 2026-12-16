import type { LoShuContent } from "./types";

/** Follows the usual modern Lo Shu readings. Softened where books predict loss, illness or money. */
export const en: LoShuContent = {
  digits: {
    1: {
      theme: "Communication and self-expression",
      readings: {
        none: "Speaking up for yourself may take practice. People with no 1 are said to understand others well but find their own needs hard to put into words.",
        one: "You can talk about most things, but feelings come out less easily. A single 1 is read as someone who says what they think and keeps quiet about what hurts.",
        two: "The balanced reading. You are said to express yourself clearly and to see both sides of an argument, which makes people trust your version of events.",
        three: "Often described as chatty and good company, with plenty to say on any subject. With some people it turns inward instead, and the words go into writing.",
        many: "So much to express that it can jam. Many 1s are read as deep sensitivity and being misunderstood, with creative work or movement as the outlet.",
      },
    },
    2: {
      theme: "Intuition and sensitivity",
      readings: {
        none: "Hints may pass you by. Without a 2, people are said to rely on facts over feelings, and to do better when others tell them plainly what is wrong.",
        one: "Sensitive and intuitive, with feelings that are easily touched. A single 2 is said to sense the mood of a room, and to need quiet time after a crowded one.",
        two: "A stronger gift than a single 2. A 22 in the grid is read as sharp instinct about people: you are said to size someone up at a first meeting and usually be right.",
        three: "The sensitivity becomes hard to switch off. A 222 is said to pick up everyone's feelings, take remarks to heart, and withdraw to recover.",
        many: "Emotion at full volume. This is read as reacting quickly and feeling things longer than others do, so patience and calm company are said to help.",
      },
    },
    3: {
      theme: "Imagination and memory",
      readings: {
        none: "You may doubt your own ideas. No 3 is read as a practical mind that prefers proof, and confidence that grows with each thing finished.",
        one: "A good memory and a cheerful imagination. A single 3 is said to bring optimism, and ideas that can actually be used.",
        two: "Vivid imagination and a way with words. A 33 is linked with writers and storytellers, and with a mildly unusual way of seeing things.",
        three: "The inner world can be more interesting than the outer one. A 333 is said to drift off mid-conversation and come back with a brilliant, unrelated idea.",
        many: "Imagination running ahead of events, in both hopes and worries. Writing ideas down is the usual advice.",
      },
    },
    4: {
      theme: "Order and practical skill",
      readings: {
        none: "Routine may feel like a cage. No 4 is read as being flexible and a bit disorganised, with lists and deadlines as useful friends.",
        one: "Neat, practical and good with your hands. A single 4 is said to like a plan, and to finish the job before celebrating it.",
        two: "Method is second nature. A 44 is read as someone who trusts what can be touched and measured, and may dismiss an idea before it has been tried.",
        three: "Hard work can crowd everything else out. A 444 is linked with great skill and with needing a reminder to stop and play.",
        many: "Practical to the limit. This is read as remarkable stamina for detailed work, balanced best by people who pull you away from it.",
      },
    },
    5: {
      theme: "Balance and willpower",
      readings: {
        none: "The centre of the square is open. No 5 is read as needing a push to set goals, and doing well with a friend or a deadline to keep you going.",
        one: "Steady and kind. A single 5 sits at the centre and is said to hold the rest of the grid together, bringing balance and sympathy for others.",
        two: "Drive and intensity. A 55 is read as strong determination and confidence, which others may feel as pressure when you want something.",
        three: "A great deal of energy looking for a target. A 555 is said to love change and risk, and to speak first and think on the way home.",
        many: "Life at high speed. Many 5s are read as restless and adventurous, with pausing before big decisions as the lesson.",
      },
    },
    6: {
      theme: "Home, care and creativity",
      readings: {
        none: "You may keep your feelings about family to yourself. No 6 is read as independence, with affection shown through actions more than words.",
        one: "Home comes first. A single 6 is linked with love of family, a sense of responsibility, and a space other people enjoy visiting.",
        two: "Creative talent with a layer of worry. A 66 is said to care so much about loved ones that it fusses, and to need rest and praise to do its best work.",
        three: "Protective to a fault. A 666 is read as deep devotion that can tip into anxiety, and it has nothing to do with the Western superstition about that number.",
        many: "Strong creativity and strong emotion together. The usual advice is a creative outlet that has nothing to do with looking after anyone.",
      },
    },
    7: {
      theme: "Reflection and learning from experience",
      readings: {
        none: "Looking inward may not be your habit. No 7 is read as being independent and busy with the visible world, with less patience for the mystical.",
        one: "You learn by living it. A single 7 is said to gain wisdom from setbacks that others only read about.",
        two: "An analytical mind with a spiritual streak. A 77 is linked with research, asking deeper questions, and not accepting the first answer.",
        three: "Quiet strength, earned slowly. A 777 is read as someone tested more than most who rarely mentions it.",
        many: "Very few grids have this. It is read as a deeply private and reflective nature that needs regular time alone.",
      },
    },
    8: {
      theme: "Detail and organisation",
      readings: {
        none: "Details and paperwork may slip. No 8 is read as trusting and generous, and careless about small print.",
        one: "Careful and methodical. A single 8 is said to notice the mistake on page four, and to like finishing one thing before starting another.",
        two: "Sharp judgement and firm opinions. An 88 is read as conscientious and hard to fool, and slow to change its mind without evidence.",
        three: "Restless energy that wants results. An 888 is said to be always on to the next goal, and to settle once it knows what the goal is for.",
        many: "Constant motion. This is read as needing variety and challenge, and finding it difficult to sit still.",
      },
    },
    9: {
      theme: "Ambition and idealism",
      readings: {
        none: "Common if you were born between 2000 and 2008, when the year itself has no 9. It is read as living in the present, and needing a reason before you chase a goal.",
        one: "The wish to improve things. A single 9 is common, since every year from 1900 to 1999 has one, and it is read as healthy ambition.",
        two: "A quick mind with high ideals. A 99 is said to think clearly and expect a lot, which can sound critical to people who think more slowly.",
        three: "Big ideals and big feelings. A 999 is read as generous and passionate, with a habit of making small things sound enormous.",
        many: "Great brightness that can feel lonely. The lesson given is to use it for other people instead of measuring them against it.",
      },
    },
  },
  planes: {
    mental: {
      name: "Mental plane",
      about: "The top row, the head of the square: thinking, memory and ideas.",
      complete: "A strong intellect and memory. You are said to learn fast, plan ahead and enjoy a problem for its own sake.",
      empty: "Thinking is said to follow doing. You may learn best by trying things, not by studying them first.",
    },
    emotional: {
      name: "Emotional plane",
      about: "The middle row, the heart of the square: feelings, intuition and inner balance.",
      complete: "Emotional balance and a spiritual bent. You are said to understand your feelings and to steady other people.",
      empty: "Feelings may be kept behind glass. You are said to look calm and to need people who ask twice.",
    },
    practical: {
      name: "Practical plane",
      about: "The bottom row, the ground of the square: work, skill and everyday matters.",
      complete: "Good with the real world. You are said to turn plans into results and handle daily matters sensibly.",
      empty: "Ideas may outrun the doing. A practical friend, or a simple routine, is said to help most.",
    },
    thought: {
      name: "Thought plane",
      about: "The left column: how ideas are formed, ordered and planned.",
      complete: "A natural planner. You are said to see how a thing could work from start to finish before anyone has begun.",
      empty: "You may prefer to improvise. Plans are said to come together along the way instead of at the start.",
    },
    will: {
      name: "Will plane",
      about: "The centre column: determination and the will to see things through.",
      complete: "Persistence. This is often called the line of success, for people who are said to keep going after others stop.",
      empty: "Motivation may come and go. Shared goals are said to work better for you than private ones.",
    },
    action: {
      name: "Action plane",
      about: "The right column: putting thought into motion.",
      complete: "Energy to act. You are said to move quickly from deciding to doing, and to dislike waiting.",
      empty: "You may think for a long time before moving. Starting small is the usual advice.",
    },
    golden: {
      name: "Golden Raj Yog",
      about: "The diagonal 4, 5, 6. In Indian readings, a special line when all three are present.",
      complete: "All three numbers are here. Tradition calls this the most fortunate line, linked with recognition and comfort built through skill.",
      empty: "None of the three is here, which is nothing to worry about. The line is only read as special when complete.",
    },
    silver: {
      name: "Silver Raj Yog",
      about: "The diagonal 2, 5, 8. In Indian readings, the second special line when complete.",
      complete: "All three numbers are here. Tradition links this line with stability, and with slow, solid gains such as a home of one's own.",
      empty: "None of the three is here, and that says nothing bad. This line only counts when it is complete.",
    },
  },
};
