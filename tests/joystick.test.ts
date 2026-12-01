import {combinedDirections,joystickOffset} from '../src/game/systems/joystick';
import { describe, expect, it } from 'vitest';
import { sampleJoystick } from '../src/game/systems/joystick';

describe('virtual joystick', () => {
  it('ignores center and invalid displacement', () => {
    expect(sampleJoystick(0.1, 0.1).directions).toEqual([]);
    expect(sampleJoystick(Infinity, 1).directions).toEqual([]);
  });
  it.each([
    [1, 0, ['right']], [1, 1, ['right', 'down']], [0, 1, ['down']], [-1, 1, ['down', 'left']],
    [-1, 0, ['left']], [-1, -1, ['left', 'up']], [0, -1, ['up']], [1, -1, ['up', 'right']],
  ] as const)('maps (%s, %s) to eight directions', (x, y, expected) => {
    expect(sampleJoystick(x, y).directions).toEqual(expected);
  });
  it('clamps thumb travel to a circular boundary', () => {
    const sample = sampleJoystick(10, 10);
    expect(Math.hypot(sample.x, sample.y)).toBeCloseTo(1);
  });
});

describe('shared joystick movement input',()=>{
 it('uses the same normalized vector for keyboard and touch and recenters when released',()=>{
  expect(joystickOffset(combinedDirections(['up'],[]))).toEqual({x:0,y:-30});
  expect(joystickOffset(combinedDirections(['left'],[]))).toEqual({x:-30,y:0});
  expect(joystickOffset(combinedDirections(['right'],[]))).toEqual({x:30,y:0});
  expect(joystickOffset(combinedDirections(['down'],[]))).toEqual({x:0,y:30});
  expect(joystickOffset(combinedDirections([],[]))).toEqual({x:0,y:0});
  expect(joystickOffset(combinedDirections(['up'],['down']))).toEqual({x:0,y:0});
 });
 it('deduplicates inputs and normalizes diagonal movement',()=>{
  const directions=combinedDirections(['up','up'],['right','up']);
  expect(directions).toEqual(['up','right']);
  const offset=joystickOffset(directions);
  expect(offset.x).toBeCloseTo(30/Math.sqrt(2));expect(offset.y).toBeCloseTo(-30/Math.sqrt(2));
  expect(Math.hypot(offset.x,offset.y)).toBeCloseTo(30);
 });
});
