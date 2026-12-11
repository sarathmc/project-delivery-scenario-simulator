import { dateOnlyToUtcDate } from '../domain/validators/scenario.validator';
import { DateOnlyPipe } from './date-only.pipe';

describe('DateOnlyPipe', () => {
  const pipe = new DateOnlyPipe();

  it('preserves the ISO calendar day as a UTC date', () => {
    expect(pipe.transform('2027-03-20')?.toISOString()).toBe('2027-03-20T00:00:00.000Z');
    expect(dateOnlyToUtcDate('2024-02-29').toISOString()).toBe('2024-02-29T00:00:00.000Z');
  });

  it('returns null for a blank optional presentation value and rejects invalid dates', () => {
    expect(pipe.transform('')).toBeNull();
    expect(() => pipe.transform('2023-02-29')).toThrowError(RangeError);
  });
});

