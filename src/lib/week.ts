import type { Ride } from '../types';
import { parseDateOnly } from './date';

export type DayStatus = 'ridden' | 'rest' | 'today' | 'upcoming';

export type DayBucket = {
  status: DayStatus;
  distance: number;
  rides: Ride[];
};

// Buckets `rides` into 7 Mon-Sun slots for the week starting `weekStart`,
// classifying each day against `today`. A day with a ride is always
// 'ridden', even if that day is today - the 'today' status only applies
// while today has no ride logged yet.
export const bucketRidesByWeek = (
  rides: Ride[],
  weekStart: Date,
  today: Date = new Date(),
): DayBucket[] => {
  const todayStart = new Date(
    today.getFullYear(),
    today.getMonth(),
    today.getDate(),
  );

  const buckets: DayBucket[] = Array.from({ length: 7 }, (_, i) => {
    const day = new Date(weekStart);
    day.setDate(day.getDate() + i);

    let status: DayStatus = 'rest';
    if (day.getTime() === todayStart.getTime()) status = 'today';
    else if (day.getTime() > todayStart.getTime()) status = 'upcoming';

    return { status, distance: 0, rides: [] };
  });

  for (const ride of rides) {
    const rideDay = parseDateOnly(ride.ride_date);
    const offset = Math.round(
      (rideDay.getTime() - weekStart.getTime()) / 86_400_000,
    );
    if (offset < 0 || offset > 6) continue;

    buckets[offset].distance += Number(ride.distance);
    buckets[offset].rides.push(ride);
    buckets[offset].status = 'ridden';
  }

  return buckets;
};
