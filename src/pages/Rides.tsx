import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { AddLogForm } from '../components/AddLogForm';
import { type Ride } from '../types';
import { Modal } from './Modal';
import { Logo } from '../components/Logo';
import {
  WeeklyChart,
  type DayHoverDetail,
} from '../components/Rides/WeeklyChart';
import { RideRow } from '../components/Rides/RideRow';
import { startOfWeek, formatWeekRange, formatDuration } from '../lib/date';
import { apiFetch } from '../lib/api';

const RECENT_RIDES_LIMIT = 4;

const sortRides = (list: Ride[]): Ride[] =>
  [...list].sort((a, b) => {
    const dateCompare = b.ride_date
      .slice(0, 10)
      .localeCompare(a.ride_date.slice(0, 10));
    return dateCompare !== 0 ? dateCompare : b.id - a.id;
  });

const describeDay = (detail: DayHoverDetail): string => {
  if (detail.status === 'ridden') {
    const parts = [
      detail.day,
      `${detail.distance.toFixed(1)} mi`,
      formatDuration(detail.durationSeconds),
    ];
    if (detail.avgPower > 0) parts.push(`${detail.avgPower} W`);
    return parts.join(' · ');
  }
  if (detail.status === 'today') return `${detail.day} · Today · No ride yet`;
  if (detail.status === 'upcoming') return `${detail.day} · Upcoming`;
  return `${detail.day} · Rest day`;
};

export const Rides = () => {
  const navigate = useNavigate();
  const [rides, setRides] = useState<Ride[]>([]);
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [showAll, setShowAll] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [hoveredDay, setHoveredDay] = useState<DayHoverDetail | null>(null);

  // Add a new ride
  const handleAddRide = (newRide: Ride) => {
    setRides((current) => sortRides([...current, newRide]));
    setIsOpen(false); // Close the modal after submitting the new ride
  };

  // Close Modal
  const handleClose = () => setIsOpen(false);

  useEffect(() => {
    const fetchRides = async () => {
      try {
        // get token from user
        const token = localStorage.getItem('token');
        if (!token) {
          navigate('/sign-in');
          return;
        }

        const result = await apiFetch<Ride[]>('/rides');
        setRides(sortRides(result));
      } catch (err) {
        console.error('Message:', err);
        setError(
          err instanceof Error ? err.message : 'Failed to load rides.',
        );
      } finally {
        setIsLoading(false);
      }
    };

    fetchRides();
  }, [navigate]);

  // Get total miles
  const totalMiles = rides.reduce(
    (sum, ride) => sum + Number(ride.distance),
    0,
  );
  const visibleRides = showAll
    ? rides
    : rides.slice(0, RECENT_RIDES_LIMIT);

  return (
    // Main Section of Content
    <main className='flex flex-col gap-5 p-5 w-full'>
      <div className='flex justify-center'>
        <Logo />
      </div>

      {/* Header */}
      <h1 className='text-3xl text-white font-semibold'>Rides</h1>

      {/* Description + Add Button */}
      <div className='flex justify-between items-center'>
        {/* Grouped Description */}
        <div className='flex flex-col text-lime'>
          <p className='text-base'>
            {rides.length} {rides.length === 1 ? 'ride' : 'rides'}
          </p>
          <p className='text-base'>{totalMiles.toFixed(1)} miles</p>
        </div>

        {/* Add log Button - */}
        <button
          className='flex bg-lime hover:bg-slight-lime items-center rounded-xl px-5 py-2 h-min cursor-pointer'
          type='button'
          onClick={() => setIsOpen(true)}
        >
          Add Log
        </button>
      </div>

      {/* Chart Streak */}
      <div className='flex flex-col w-full bg-slight-purple/40 font-semibold text-slight-purple rounded-2xl gap-5 p-3'>
        {/* title + data display */}
        <div className='flex justify-between gap-3'>
          {/* Currently week */}
          <p>{formatWeekRange(startOfWeek())}</p>

          {/* Details - swaps with the hovered day */}
          <p className='text-right'>
            {hoveredDay
              ? describeDay(hoveredDay)
              : 'Hover a day to see details'}
          </p>
        </div>

        {/* Weekly Chart Component - chart.js */}
        <WeeklyChart rides={rides} onDayHover={setHoveredDay} />
      </div>

      {/* Recent rides */}
      <div className='flex w-full flex-col gap-5 text-white'>
        <h4 className='text-lg'>Recent Rides</h4>

        {isLoading ? (
          <p className='text-muted'>Loading rides...</p>
        ) : error ? (
          <p role='alert' className='text-red-400'>
            {error}
          </p>
        ) : rides.length === 0 ? (
          <p className='text-muted'>
            No rides yet. Add your first ride to get started.
          </p>
        ) : (
          /* Data - RideRow - Limit 4 then View All button */
          visibleRides.map((ride) => <RideRow key={ride.id} ride={ride} />)
        )}

        {/* View All */}
        {rides.length > RECENT_RIDES_LIMIT && (
          <button
            type='button'
            onClick={() => setShowAll((open) => !open)}
            className='text-lime underline cursor-pointer'
          >
            {showAll ? 'Show Less' : 'View All'}
          </button>
        )}
      </div>

      {/* Form Module */}
      <Modal isOpen={isOpen} onClose={handleClose}>
        <AddLogForm onAddRide={handleAddRide} />
      </Modal>
    </main>
  );
};
