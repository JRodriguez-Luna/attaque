import { Chart } from 'chart.js/auto';
import { useEffect, useRef } from 'react';
import type { Ride } from '../../types';
import { startOfWeek, formatDuration } from '../../lib/date';
import { bucketRidesByWeek, type DayStatus } from '../../lib/week';

export type { DayBucket, DayStatus } from '../../lib/week';

export type DayHoverDetail = {
  day: string;
  status: DayStatus;
  distance: number;
  durationSeconds: number;
  avgPower: number;
};

type WeeklyChartProps = {
  rides: Ride[];
  onDayHover?: (detail: DayHoverDetail | null) => void;
};

const DAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const REST_STUB = 1;
const LIME = '#95F98A';
const REST_COLOR = '#3D2464';
const UPCOMING_COLOR = 'rgba(61, 36, 100, 0.4)';

export const WeeklyChart = ({ rides, onDayHover }: WeeklyChartProps) => {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!ref.current) return;
    const canvas = ref.current;

    const buckets = bucketRidesByWeek(rides, startOfWeek());

    const data = buckets.map((b) =>
      b.status === 'ridden' ? b.distance : REST_STUB,
    );
    const backgroundColor = buckets.map((b) => {
      if (b.status === 'ridden') return LIME;
      if (b.status === 'upcoming') return UPCOMING_COLOR;
      return REST_COLOR;
    });
    const borderColor = buckets.map((b) =>
      b.status === 'today' ? LIME : 'transparent',
    );
    const borderWidth = buckets.map((b) => (b.status === 'today' ? 2 : 0));

    const chart = new Chart(canvas, {
      type: 'bar',
      // Data from user
      data: {
        labels: DAY_LABELS,
        datasets: [
          {
            label: '',
            data,
            backgroundColor,
            borderColor,
            borderWidth,
          },
        ],
      },
      // Modify Chart text and others
      options: {
        indexAxis: 'y',
        onHover: (_event, elements) => {
          if (!onDayHover) return;
          if (elements.length === 0) {
            onDayHover(null);
            return;
          }

          const index = elements[0].index;
          const bucket = buckets[index];
          if (!bucket) {
            onDayHover(null);
            return;
          }

          const durationSeconds = bucket.rides.reduce(
            (sum, r) => sum + (r.duration_seconds ?? 0),
            0,
          );
          const avgPower =
            bucket.rides.length > 0
              ? Math.round(
                  bucket.rides.reduce((sum, r) => sum + (r.avg_power ?? 0), 0) /
                    bucket.rides.length,
                )
              : 0;

          onDayHover({
            day: DAY_LABELS[index],
            status: bucket.status,
            distance: bucket.distance,
            durationSeconds,
            avgPower,
          });
        },
        plugins: {
          legend: { display: false },
          // Modified Hover box
          tooltip: {
            displayColors: false,
            backgroundColor: '#1A0B2E',
            titleColor: '#fff',
            bodyColor: '#A99BC4',
            padding: 10,
            cornerRadius: 8,
            callbacks: {
              label: (ctx) => {
                const bucket = buckets[ctx.dataIndex];

                if (bucket.status === 'ridden') {
                  const seconds = bucket.rides.reduce(
                    (sum, r) => sum + (r.duration_seconds ?? 0),
                    0,
                  );
                  const avgPower = Math.round(
                    bucket.rides.reduce(
                      (sum, r) => sum + (r.avg_power ?? 0),
                      0,
                    ) / bucket.rides.length,
                  );
                  return [
                    `${bucket.distance.toFixed(1)} mi`,
                    formatDuration(seconds),
                    `${avgPower} W`,
                  ];
                }
                if (bucket.status === 'today') return ['Today', 'No ride yet'];
                if (bucket.status === 'upcoming') return ['Upcoming'];
                return ['Rest day'];
              },
            },
          },
        },
        // X and Y Axis modification
        scales: {
          x: {
            ticks: { color: '#B6AED4' },
            grid: { display: false },
            border: { display: false },
            display: false,
          },
          y: {
            ticks: { color: '#B6AED4' },
            grid: { display: false },
            border: { display: false },
          },
        },
      },
    });

    const handleMouseLeave = () => onDayHover?.(null);
    canvas.addEventListener('mouseleave', handleMouseLeave);

    return () => {
      canvas.removeEventListener('mouseleave', handleMouseLeave);
      chart.destroy();
    };
  }, [rides, onDayHover]);

  return (
    // Bar chart / Mon - Sun
    <div>
      <canvas ref={ref} />
    </div>
  );
};
