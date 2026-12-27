const questions = [
  "We’ve had a fight. Now what?",
  "What’s really not worth fighting over?",
  "What’s the golden rule of sharing a bathroom?",
  "What’s one purchase that could save our marriage?",
  "How do we politely tell each other we’re being annoying?",
  "What’s your go-to peace offering?",
  "What’s the secret to deciding what to eat every night?",
  "What’s one marriage rule you’d happily break?",
  "What should we absolutely not take advice from our parents on?",
  "How long is too long to stay mad?",
  "What’s one thing we should always have two of?",
  "How do we keep things fun on a random Tuesday?",
  "What’s the secret to surviving an IKEA trip together?",
  "What do we do when we’re both in a bad mood?",
  "What’s a completely unnecessary tradition we should start?",
  "What’s your best “trust me on this one” marriage tip?",
  "What’s the worst marriage advice you’ve ever heard?",
  "What’s something nobody tells you about being married?",
  "What’s the most underrated romantic gesture?",
  "What’s the etiquette for watching the next episode without your spouse?",
  "How do we tell each other it’s time to leave a party?",
  "What’s one thing we should outsource for the sake of our marriage?",
  "How do we keep the romance alive when we’re both in pyjamas by 8?",
  "What should we do when neither of us wants to be the responsible adult?",
  "What should we still be doing when we’re 70?"
];

export function drawAdviceQuestion(previous?: string) {
  const pool = questions.filter(question => question !== previous);
  return pool[Math.floor(Math.random() * pool.length)];
}
