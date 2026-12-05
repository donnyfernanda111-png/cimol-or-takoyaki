import React from 'react';
import {
  ArcElement,
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Filler,
  Legend,
  LineElement,
  LinearScale,
  PointElement,
  Title,
  Tooltip,
} from 'chart.js';
import { Bar, Doughnut, Line } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

export const RevenueTrendChart: React.FC<{
  labels: string[];
  values: number[];
}> = ({ labels, values }) => {
  return (
    <Line
      data={{
        labels,
        datasets: [
          {
            label: 'Pendapatan Harian (Rp)',
            data: values,
            borderColor: '#EA580C',
            backgroundColor: 'rgba(234, 88, 12, 0.14)',
            fill: true,
            tension: 0.35,
            pointBackgroundColor: '#451A03',
            pointBorderColor: '#FACC15',
            pointBorderWidth: 2,
            pointRadius: 4,
          },
        ],
      }}
      options={{
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: (ctx) =>
                `Rp ${Number(ctx.parsed.y || 0).toLocaleString('id-ID')}`,
            },
          },
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: { color: '#78350F', font: { size: 11 } },
          },
          y: {
            grid: { color: 'rgba(120, 53, 15, 0.08)' },
            ticks: {
              color: '#78350F',
              font: { size: 11 },
              callback: (v) => `Rp ${(Number(v) / 1000).toLocaleString('id-ID')}rb`,
            },
          },
        },
      }}
    />
  );
};

export const CategoryShareChart: React.FC<{
  labels: string[];
  values: number[];
}> = ({ labels, values }) => {
  return (
    <Doughnut
      data={{
        labels,
        datasets: [
          {
            data: values,
            backgroundColor: ['#EA580C', '#EAB308', '#78350F', '#F59E0B'],
            borderColor: '#FFFFFF',
            borderWidth: 2,
          },
        ],
      }}
      options={{
        responsive: true,
        maintainAspectRatio: false,
        cutout: '64%',
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              color: '#451A03',
              boxWidth: 12,
              padding: 14,
              font: { size: 12 },
            },
          },
        },
      }}
    />
  );
};

export const GeoZoneBarChart: React.FC<{
  labels: string[];
  customerCounts: number[];
  orderCounts: number[];
}> = ({ labels, customerCounts, orderCounts }) => {
  return (
    <Bar
      data={{
        labels,
        datasets: [
          {
            label: 'Jumlah Pelanggan',
            data: customerCounts,
            backgroundColor: '#78350F',
            borderRadius: 6,
          },
          {
            label: 'Total Pesanan',
            data: orderCounts,
            backgroundColor: '#EA580C',
            borderRadius: 6,
          },
        ],
      }}
      options={{
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'top',
            labels: { color: '#451A03', boxWidth: 12, font: { size: 12 } },
          },
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: { color: '#451A03', font: { size: 11 } },
          },
          y: {
            beginAtZero: true,
            grid: { color: 'rgba(120, 53, 15, 0.08)' },
            ticks: { color: '#78350F', stepSize: 2, font: { size: 11 } },
          },
        },
      }}
    />
  );
};
