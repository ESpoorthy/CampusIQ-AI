import type { EngineeringSubject, Flashcard } from '../data/catalog';

export function filterSubjects(items: EngineeringSubject[], query: string, level = 'All', branch = 'All'): EngineeringSubject[] {
  const needle = query.trim().toLowerCase();
  return items.filter(subject =>
    (level === 'All' || subject.level === level) &&
    (branch === 'All' || subject.branches.includes(branch)) &&
    (!needle || `${subject.name} ${subject.description} ${subject.branches.join(' ')}`.toLowerCase().includes(needle)),
  );
}
export function getFlashcardTopics(cards: Flashcard[]): string[] { return [...new Set(cards.map(card => card.topic))]; }
export function getNextFlashcardIndex(index: number, direction: -1 | 0 | 1, length: number): number { return length <= 0 ? 0 : (index + direction + length) % length; }
export function scoreStepSequence(ordered: string[], correct: string[]): number { return ordered.reduce((score, step, index) => score + (step === correct[index] ? 1 : 0), 0); }
export function isConceptMatch(conceptId: string, definitionId: string): boolean { return conceptId === definitionId; }
export function normalizeFormulaAnswer(value: string): string { return value.trim().toLowerCase().replace(/\s/g, ''); }
export function scoreFormulaAnswers(answers: string[][], expected: string[][]): number {
  return expected.reduce((score, blanks, questionIndex) => score + blanks.reduce((n, answer, blankIndex) =>
    n + (normalizeFormulaAnswer(answers[questionIndex]?.[blankIndex] || '') === normalizeFormulaAnswer(answer) ? 1 : 0), 0), 0);
}
export function isVisualAnswer(choice: number, correct: number): boolean { return choice === correct; }
