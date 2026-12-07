import { describe, expect, it } from 'vitest';
import { branches, flashcards, mathCurriculum, subjects } from '../src/features/learning/data/catalog';

describe('Learning Hub catalog', () => {
  it('includes the full engineering subject and branch coverage', () => {
    expect(subjects).toHaveLength(19);
    expect(branches).toHaveLength(7);
    expect(new Set(subjects.map(subject => subject.level))).toEqual(new Set(['Foundational', 'Intermediate', 'Advanced']));
    for (const branch of branches) expect(subjects.some(subject => subject.branches.includes(branch))).toBe(true);
  });

  it('preserves M1 through M4 curriculum and original flashcard collection', () => {
    expect(mathCurriculum.map(module => module.module)).toEqual(['M1', 'M2', 'M3', 'M4']);
    expect(flashcards).toHaveLength(44);
    expect(flashcards.some(card => card.topic === 'Thermodynamics')).toBe(true);
    expect(flashcards.every(card => card.front.length > 0 && card.back.length > 0)).toBe(true);
  });
});
