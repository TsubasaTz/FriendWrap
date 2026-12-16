import { describe, expect, it } from 'vitest';
import { wrappedSchema } from '../schemas/wrappedSchema';
import { createBlankProject, createDemoProject, memoryPhotoOptions, newSlide } from './model';

describe('Studio project creation', () => {
  it('creates valid Friendship and Love projects', () => {
    for (const mode of ['friendship', 'love']) {
      expect(wrappedSchema.safeParse(createBlankProject(mode)).success).toBe(true);
      expect(wrappedSchema.safeParse(createDemoProject(mode)).success).toBe(true);
    }
  });

  it('creates valid defaults for every supported slide type', () => {
    for (const type of [
      'intro',
      'statistic',
      'ranking',
      'chart',
      'memory',
      'quote',
      'award',
      'personality',
      'timeline',
      'letter',
      'summary',
      'outro',
    ]) {
      const project = createBlankProject('love');
      project.slides = [newSlide(type)];
      expect(wrappedSchema.safeParse(project).success).toBe(true);
    }
  });

  it('uses a distinct Love theme and Love demo content', () => {
    const project = createDemoProject('love');
    expect(project.theme.primary).toBe('#D94F83');
    expect(project.slides.some((slide) => slide.title === 'Hugs Shared')).toBe(true);
  });

  it('provides four schema-valid built-in Memory illustrations for both modes', () => {
    expect(memoryPhotoOptions.map((option) => option.label)).toEqual([
      'Heart',
      'Smiling face',
      'Camera',
      'Picture frame',
    ]);

    for (const mode of ['friendship', 'love']) {
      const project = createBlankProject(mode);
      for (const option of memoryPhotoOptions) {
        project.slides = [
          { ...newSlide('memory'), images: [{ src: option.src, alt: option.alt }] },
        ];
        expect(wrappedSchema.safeParse(project).success).toBe(true);
      }
    }
  });
});
