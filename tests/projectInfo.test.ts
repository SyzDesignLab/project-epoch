import { describe, expect, it } from 'vitest';
import { projectInfo } from '../src/core/projectInfo';

describe('project metadata', () => {
  it('identifies the project and foundation version', () => {
    expect(projectInfo.name).toBe('Project Epoch');
    expect(projectInfo.version).toMatch(/^\d+\.\d+\.\d+$/);
  });
});
