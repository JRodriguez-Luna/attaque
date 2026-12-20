import { useState } from 'react';
import { useNavigate } from 'react-router';
import type { Ride } from '../types';
import { Input } from './Input';
import { toDateInputValue } from '../lib/date';
import { apiFetch } from '../lib/api';

type AddLogFormProps = {
  onAddRide: (newRide: Ride) => void;
};

const rideTypes = ['Road', 'Gravel', 'Indoor'] as const;

export const AddLogForm = ({ onAddRide }: AddLogFormProps) => {
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleActionSubmit = async (formData: FormData) => {
    if (isSubmitting) return;

    setIsSubmitting(true);
    setError(null);

    try {
      const data = Object.fromEntries(formData);
      const token = localStorage.getItem('token');

      if (!token) {
        navigate('/sign-in');
        return;
      }

      const durationMinutes = String(data.duration_minutes ?? '').trim();
      const elevationGain = String(data.elevation_gain ?? '').trim();

      const payload = {
        title: String(data.title ?? '').trim(),
        description: String(data.description ?? '').trim(),
        distance: Number(data.distance),
        avg_speed: Number(data.avg_speed),
        avg_power: Number(data.avg_power),
        duration_seconds: durationMinutes
          ? Math.round(Number(durationMinutes) * 60)
          : null,
        elevation_gain: elevationGain ? Number(elevationGain) : null,
        ride_type: data.ride_type ? String(data.ride_type) : null,
        ride_date: String(data.ride_date ?? ''),
      };

      // Post ride with authorization token
      const newRide = await apiFetch<Ride>('/rides', {
        method: 'POST',
        body: payload,
      });
      onAddRide(newRide);
    } catch (err) {
      console.error('message', err);
      setError(err instanceof Error ? err.message : 'Failed to save ride.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form
      action={handleActionSubmit}
      className='flex flex-col gap-3 bg-active text-white max-h-[75vh] overflow-y-auto pr-1'
    >
      <h2 className='text-2xl font-semibold'>Add Log</h2>

      {/* title */}
      <Input
        name='title'
        type='text'
        placeholder='Morning Commute'
        maxLength={30}
        required
      />

      {/* description */}
      <Input
        name='description'
        type='textarea'
        placeholder='Easy spin to the office.'
        maxLength={500}
        required
      />

      {/* ride_type + ride_date */}
      <div className='grid grid-cols-2 gap-3'>
        <Input
          name='ride_type'
          label='ride type'
          type='select'
          options={rideTypes}
          defaultValue='Road'
          required
        />
        <Input
          name='ride_date'
          type='date'
          defaultValue={toDateInputValue()}
          required
        />
      </div>

      {/* distance + avg_speed */}
      <div className='grid grid-cols-2 gap-3'>
        <Input
          name='distance'
          label='distance (mi)'
          type='number'
          min={0}
          step='0.1'
          placeholder='10.0'
          required
        />
        <Input
          name='avg_speed'
          label='avg speed (mph)'
          type='number'
          min={0}
          step='0.1'
          placeholder='15.5'
          required
        />
      </div>

      {/* avg_power + duration */}
      <div className='grid grid-cols-2 gap-3'>
        <Input
          name='avg_power'
          label='avg power (w)'
          type='number'
          min={0}
          step='1'
          placeholder='185'
          required
        />
        <Input
          name='duration_minutes'
          label='duration (min)'
          type='number'
          min={0}
          step='1'
          placeholder='45'
        />
      </div>

      {/* elevation_gain */}
      <Input
        name='elevation_gain'
        label='elevation gain (ft)'
        type='number'
        min={0}
        step='1'
        placeholder='150'
      />

      {error && (
        <p role='alert' className='text-sm text-red-400'>
          {error}
        </p>
      )}

      {/* Submit Button */}
      <button
        className='cursor-pointer p-4 rounded-xl text-active font-semibold bg-lime hover:bg-slight-lime disabled:opacity-60 disabled:cursor-not-allowed'
        type='submit'
        disabled={isSubmitting}
        aria-busy={isSubmitting}
      >
        {isSubmitting ? 'Saving...' : 'Save'}
      </button>
    </form>
  );
};
