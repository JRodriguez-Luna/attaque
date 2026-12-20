import { describe, expect, it } from 'vitest';
import {
  formatDuration,
  formatWeekRange,
  startOfWeek,
} from './date';

describe('startOfWeek', () => {
  it('returns Monday at local midnight for a midweek date', () => {
    const result = startOfWeek(new Date(2025, 7, 20, 15, 30));

    expect(result.getFullYear()).toBe(2025);
    expect(result.getMonth()).toBe(7);
    expect(result.getDate()).toBe(18);
    expect(result.getDay()).toBe(1);
    expect(result.getHours()).toBe(0);
    expect(result.getMinutes()).toBe(0);
    expect(result.getSeconds()).toBe(0);
    expect(result.getMilliseconds()).toBe(0);
  });

  it('returns the same day for a Monday', () => {
    const result = startOfWeek(new Date(2025, 7, 18, 9));

    expect(result.getFullYear()).toBe(2025);
    expect(result.getMonth()).toBe(7);
    expect(result.getDate()).toBe(18);
  });

  it('returns the previous Monday for a Sunday', () => {
    const result = startOfWeek(new Date(2025, 7, 24, 23, 59));

    expect(result.getFullYear()).toBe(2025);
    expect(result.getMonth()).toBe(7);
    expect(result.getDate()).toBe(18);
  });

  it('crosses a month boundary when needed', () => {
    const result = startOfWeek(new Date(2025, 7, 31));

    expect(result.getFullYear()).toBe(2025);
    expect(result.getMonth()).toBe(7);
    expect(result.getDate()).toBe(25);
  });
});

describe('formatWeekRange', () => {
  it('formats a range within one month', () => {
    expect(formatWeekRange(new Date(2025, 7, 23))).toBe('Aug 23 - 29');
  });

  it('formats a range spanning two months', () => {
    expect(formatWeekRange(new Date(2025, 5, 30))).toBe('Jun 30 - Jul 6');
  });

  it('formats a range spanning two years', () => {
    expect(formatWeekRange(new Date(2025, 11, 29))).toBe('Dec 29 - Jan 4');
  });
});

describe('formatDuration', () => {
  it('formats zero seconds', () => {
    expect(formatDuration(0)).toBe('0m');
  });

  it('rounds under a minute up to one minute', () => {
    expect(formatDuration(59)).toBe('1m');
  });

  it('formats exactly one minute', () => {
    expect(formatDuration(60)).toBe('1m');
  });

  it('carries rounded minutes into the hour', () => {
    expect(formatDuration(3599)).toBe('1h 00m');
  });

  it('formats exactly one hour', () => {
    expect(formatDuration(3600)).toBe('1h 00m');
  });

  it('pads minutes for durations over an hour', () => {
    expect(formatDuration(3660)).toBe('1h 01m');
    expect(formatDuration(5399)).toBe('1h 30m');
  });

  it('carries across multiple hours', () => {
    expect(formatDuration(7200)).toBe('2h 00m');
  });
});
