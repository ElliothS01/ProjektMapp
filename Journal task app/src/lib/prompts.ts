export const PROMPTS = [
  'What made you smile today?',
  'What is something you are looking forward to?',
  'What drained your energy today, and what restored it?',
  'Describe a small moment you want to remember.',
  'What is on your mind right now?',
  'What did you learn today?',
  'Who made a difference to your day?',
  'What would make tomorrow a good day?',
  'What are you proud of this week?',
  'What is something you could let go of?',
  'How did you take care of yourself today?',
  'What surprised you recently?',
  'What is a worry you can put down on paper?',
  'Where did you feel most like yourself today?',
  'What is one thing you would do differently today?',
  'What are three things you noticed on your way somewhere?',
  'What conversation stayed with you?',
  'What does rest look like for you right now?',
  'What is a goal you have been quietly working on?',
  'What made today different from yesterday?',
  'What are you curious about lately?',
  'Write a short note to yourself one year from now.',
  'What felt easy today? What felt hard?',
  'What is something kind someone did for you?',
  'What song, book, or show fits your mood today?',
  'What would you like more of in your life?',
  'What boundary did you keep, or wish you had kept?',
  'When did you feel calm today?',
  'What is a decision you are thinking about?',
  'Describe your day in five words, then explain them.',
]

const DAY_MS = 24 * 60 * 60 * 1000

/** Index of today's prompt: the same all day, a new one each day. */
export const dailyPromptIndex = () => {
  const now = new Date()
  const localDays = Math.floor((now.getTime() - now.getTimezoneOffset() * 60000) / DAY_MS)
  return localDays % PROMPTS.length
}
