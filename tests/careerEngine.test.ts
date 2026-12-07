import { describe, expect, it } from 'vitest';
import { CareerAssessmentInput, evaluateCareerMatches } from '../server/careerEngine';

function makeBaseInput(overrides: Partial<CareerAssessmentInput> = {}): CareerAssessmentInput {
  return {
    academicStream: 'Computer Science',
    degree: 'B.Tech',
    yearOfStudy: 3,
    cgpaRange: '8.5 - 9.4',
    technicalSkills: ['Machine Learning', 'Statistics', 'Deep Learning', 'Data Structures'],
    programmingLanguages: ['Python', 'SQL'],
    softSkills: ['Communication'],
    interests: ['Artificial Intelligence', 'Data Science', 'Research'],
    workEnvironment: 'Research & Engineering Lab',
    problemSolvingStyle: 'Analytical & Mathematical',
    careerGoals: 'Build applied machine learning pipelines.',
    preferredIndustries: ['Artificial Intelligence', 'FinTech'],
    learningPreference: 'Project-Based',
    improvementAreas: ['Model Deployment'],
    weeklyStudyHours: 14,
    questionnaireScores: {
      logicalSolving: 5,
      buildingSoftware: 4,
      analyzingData: 5,
      artificialIntelligence: 5,
      creativeDesign: 2,
      peopleLeadership: 3,
      academicResearch: 4,
    },
    ...overrides,
  };
}

describe('Hybrid Career Recommendation Engine', () => {
  it('ranks AI & Machine Learning roles highest for ML-aligned assessment profiles', () => {
    const matches = evaluateCareerMatches(makeBaseInput());

    expect(matches).toHaveLength(5);
    const titles = matches.map((m) => m.careerTitle);
    expect(titles[0]).toBe('Machine Learning Engineer');
    expect(titles).toContain('Data Scientist');

    for (const match of matches) {
      expect(match.estimatedCompatibility).toBeGreaterThanOrEqual(32);
      expect(match.estimatedCompatibility).toBeLessThanOrEqual(96);
      expect(match.roadmapPhases).toHaveLength(7);
      expect(match.rationale.length).toBeGreaterThan(20);
    }
  });

  it('identifies matching skills and priority missing skills accurately', () => {
    const matches = evaluateCareerMatches(
      makeBaseInput({
        technicalSkills: ['React', 'TypeScript', 'Git'],
        programmingLanguages: ['TypeScript', 'JavaScript'],
        interests: ['Software Development', 'Web & Mobile Apps'],
        preferredIndustries: ['SaaS', 'EdTech'],
        workEnvironment: 'Product Tech Team',
        problemSolvingStyle: 'System Building & Prototyping',
        questionnaireScores: {
          logicalSolving: 4,
          buildingSoftware: 5,
          analyzingData: 2,
          artificialIntelligence: 2,
          creativeDesign: 4,
          peopleLeadership: 3,
          academicResearch: 2,
        },
      }),
    );

    const fullStack = matches.find((m) => m.careerTitle === 'Full Stack Developer');
    expect(fullStack).toBeDefined();
    expect(fullStack!.matchingSkills).toContain('React');
    expect(fullStack!.matchingSkills).toContain('TypeScript');
    expect(fullStack!.missingSkills).toContain('Databases');
  });

  it('scales 7-phase roadmap weekly durations based on weekly study hours', () => {
    const fastPace = evaluateCareerMatches(makeBaseInput({ weeklyStudyHours: 25 }));
    const steadyPace = evaluateCareerMatches(makeBaseInput({ weeklyStudyHours: 6 }));

    const fastTotalWeeks = fastPace[0].roadmapPhases.reduce((s, p) => s + p.estimatedWeeks, 0);
    const steadyTotalWeeks = steadyPace[0].roadmapPhases.reduce((s, p) => s + p.estimatedWeeks, 0);

    expect(fastTotalWeeks).toBeLessThan(steadyTotalWeeks);
  });
});
