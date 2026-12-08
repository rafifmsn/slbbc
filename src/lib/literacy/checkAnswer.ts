import type { ExerciseItem } from './types';

export function normalizeTextAnswer(input: string): string {
  return input.trim().toLowerCase().replace(/\s+/g, ' ');
}

export function checkExerciseAnswer(
  exercise: ExerciseItem,
  userAnswer: string | string[],
): boolean {
  if (exercise.kind === 'spok_order') {
    if (!Array.isArray(exercise.answer) || !Array.isArray(userAnswer)) {
      return false;
    }
    if (exercise.answer.length !== userAnswer.length) {
      return false;
    }
    return exercise.answer.every(
      (part, index) => normalizeTextAnswer(part) === normalizeTextAnswer(userAnswer[index] ?? ''),
    );
  }

  if (typeof exercise.answer !== 'string' || typeof userAnswer !== 'string') {
    return false;
  }
  return normalizeTextAnswer(exercise.answer) === normalizeTextAnswer(userAnswer);
}

export function revealMaskedLetter(word: string, currentMask: string): string {
  const wordChars = Array.from(word.toUpperCase());
  const maskChars = Array.from(currentMask.toUpperCase());
  for (let i = 0; i < wordChars.length; i++) {
    if (maskChars[i] === '_' && wordChars[i] !== ' ' && wordChars[i] !== '-') {
      maskChars[i] = wordChars[i];
      break;
    }
  }
  return maskChars.join('');
}
