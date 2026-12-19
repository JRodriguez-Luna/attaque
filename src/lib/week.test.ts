import { describe, expect, it } from 'vitest';
import type { Ride } from '../types';
import { bucketRidesByWeek } from './week';

const makeRide = (overrides: Partial<Ride> = {}): Ride => ({
  id: 1,
  title: 'Morning Ride',
  description: 'Easy spin',
  distance: '10',
  avg_speed: '15',
  avg_power: 150,
  duration_seconds: 3600,
  elevation_gain: null,
  ride_type: 'Road',
  xp_earned: null,
  ride_date: '2025-08-18',
  created_at: '2025-08-18T12:00:00Z',
  ...overrides,
});

const weekStart = new Date(2025, 7, 18); // Monday, Aug 18 2025

describe('bucketRidesByWeek', () => {
  it('returns seven Mon-Sun buckets classified against today', () => {
    const buckets = bucketRidesByWeek([], weekStart, new Date(2025, 7, 20));

    expect(buckets).toHaveLength(7);
    expect(buckets.map((bucket) => bucket.status)).toEqual([
      'rest',
      'rest',
      'today',
      'upcoming',
      'upcoming',
      'upcoming',
      'upcoming',
    ]);
    expect(buckets.every((bucket) => bucket.distance === 0)).toBe(true);
    expect(buckets.every((bucket) => bucket.rides.length === 0)).toBe(true);
  });

  it('sums distances, groups rides by day, and ignores other weeks', () => {
    const rides = [
      makeRide({ id: 1, ride_date: '2025-08-18', distance: '10.5' }),
      makeRide({
        id: 2,
        ride_date: '2025-08-18T00:00:00.000Z',
        distance: '4.5',
      }),
      makeRide({ id: 3, ride_date: '2025-08-20', distance: '20' }),
      makeRide({ id: 4, ride_date: '2025-08-17', distance: '5' }),
      makeRide({ id: 5, ride_date: '2025-08-25', distance: '7' }),
    ];

    const buckets = bucketRidesByWeek(rides, weekStart, new Date(2025, 7, 20));

    expect(buckets[0].status).toBe('ridden');
    expect(buckets[0].distance).toBe(15);
    expect(buckets[0].rides.map((ride) => ride.id)).toEqual([1, 2]);

    expect(buckets[1].status).toBe('rest');
    expect(buckets[1].distance).toBe(0);

    // A ride on today overrides the 'today' status.
    expect(buckets[2].status).toBe('ridden');
    expect(buckets[2].distance).toBe(20);
    expect(buckets[2].rides.map((ride) => ride.id)).toEqual([3]);

    expect(buckets.slice(3).map((bucket) => bucket.distance)).toEqual([
      0, 0, 0, 0,
    ]);
  });

  it('marks days after today as upcoming', () => {
    const buckets = bucketRidesByWeek([], weekStart, new Date(2025, 7, 17));

    expect(buckets.map((bucket) => bucket.status)).toEqual([
      'upcoming',
      'upcoming',
      'upcoming',
      'upcoming',
      'upcoming',
      'upcoming',
      'upcoming',
    ]);
  });

  it('marks past days without rides as rest', () => {
    const buckets = bucketRidesByWeek([], weekStart, new Date(2025, 7, 26));

    expect(buckets.map((bucket) => bucket.status)).toEqual([
      'rest',
      'rest',
      'rest',
      'rest',
      'rest',
      'rest',
      'rest',
    ]);
  });
});
