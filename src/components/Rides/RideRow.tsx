import type { Ride } from '../../types';
import { formatDuration, parseDateOnly } from '../../lib/date';

type RideRowProps = {
  ride: Ride;
};

export const RideRow = ({ ride }: RideRowProps) => {
  const rideDate = parseDateOnly(ride.ride_date);
  const day = rideDate.getDate();
  const month = rideDate.toLocaleDateString('default', { month: 'short' });

  return (
    <div className='flex flex-col items-center gap-3 text-lg border-b border-b-border p-2'>
      <div className='flex w-full gap-5'>
        {/* Date */}
        <div className='flex flex-col items-center'>
          {/* day */}
          <span className='font-semibold'>{day}</span>
          {/* month */}
          <h5 className='text-sm font-extralight'>{month}</h5>
        </div>

        {/* title and Mini Description */}
        <div className='flex flex-col'>
          <h5 className='font-semibold'>{ride.title}</h5>
          <span className='flex text-slight-purple font-extralight text-sm gap-5'>
            {/* type */}
            <span>{ride.ride_type ?? 'Ride'}</span>
            {/* time */}
            <span>
              {ride.duration_seconds != null
                ? formatDuration(ride.duration_seconds)
                : '—'}
            </span>
            {/* avg. speed */}
            <span>{ride.avg_speed} mph</span>
          </span>
        </div>
      </div>

      {/* Data */}
      <div className='flex w-full justify-between items-center'>
        {/* Miles - mi */}
        <p className='font-extralight'>
          {ride.distance}
          <span className='text-slight-purple font-semibold'>mi</span>
        </p>

        {/* Elevation - ft */}
        <p className='font-extralight'>
          {ride.elevation_gain != null ? (
            <>
              {ride.elevation_gain}
              <span className='text-slight-purple font-semibold'>ft</span>
            </>
          ) : (
            '—'
          )}
        </p>

        {/* Power - w */}
        <p className='font-extralight'>
          {ride.avg_power}
          <span className='text-slight-purple font-semibold'>w</span>
        </p>
      </div>
    </div>
  );
};
