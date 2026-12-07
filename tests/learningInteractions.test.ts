import { describe, expect, it } from 'vitest';
import { branches, flashcards, mathCurriculum, subjects } from '../src/features/learning/data/catalog';
import { filterSubjects, getFlashcardTopics, getNextFlashcardIndex, isConceptMatch, isVisualAnswer, scoreFormulaAnswers, scoreStepSequence } from '../src/features/learning/services/learningLogic';

describe('Learning Hub migration coverage', () => {
  it('includes every engineering subject, branch, and mathematics module', () => {
    expect(subjects).toHaveLength(19);
    expect(branches).toHaveLength(7);
    expect(mathCurriculum.map(module => module.module)).toEqual(['M1', 'M2', 'M3', 'M4']);
  });

  it('searches subjects across name, description, level, and branch filters', () => {
    expect(filterSubjects(subjects, 'fluid').map(subject => subject.name)).toContain('Fluid Mechanics');
    expect(filterSubjects(subjects, '', 'Advanced', 'Aerospace').map(subject => subject.name)).toContain('Aerodynamics and Propulsion');
    expect(filterSubjects(subjects, 'missing subject')).toEqual([]);
  });

  it('preserves original flashcards and wraps/resumes card navigation', () => {
    expect(flashcards).toHaveLength(44);
    expect(getFlashcardTopics(flashcards)).toContain('Signals & Systems');
    expect(getNextFlashcardIndex(0, -1, flashcards.length)).toBe(43);
    expect(getNextFlashcardIndex(43, 1, flashcards.length)).toBe(0);
    expect(getNextFlashcardIndex(7, 0, flashcards.length)).toBe(7);
  });

  it('scores the four game interactions using their original answer rules', () => {
    expect(scoreStepSequence(['a', 'c', 'b'], ['a', 'b', 'c'])).toBe(1);
    expect(isConceptMatch('entropy', 'entropy')).toBe(true);
    expect(isConceptMatch('stress', 'matrix')).toBe(false);
    expect(scoreFormulaAnswers([[' m ', 'a'], ['r']], [['M', 'A'], ['R']])).toBe(3);
    expect(scoreFormulaAnswers([['bad']], [['V']])).toBe(0);
    expect(isVisualAnswer(2, 2)).toBe(true);
    expect(isVisualAnswer(0, 2)).toBe(false);
  });
});
