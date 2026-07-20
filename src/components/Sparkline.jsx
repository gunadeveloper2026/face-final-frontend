import React, { useMemo } from 'react';
import { Chart as ChartJS, LineElement, PointElement, LinearScale, CategoryScale, Tooltip } from 'chart.js';
import { Line } from 'react-chartjs-2';

ChartJS.register(LineElement, PointElement, LinearScale, CategoryScale, Tooltip);

export default function Sparkline({ data = [], color = '#38bdf8' }) {
  const chartData = useMemo(() => ({
    labels: data.map((_, i) => i + 1),
    datasets: [
      {
        data,
        borderColor: color,
        backgroundColor: 'rgba(56,189,248,0.12)',
        fill: true,
        tension: 0.3,
        pointRadius: 0,
        borderWidth: 2,
      }
    ]
  }), [data, color]);

  const opts = useMemo(() => ({
    responsive: true,
    maintainAspectRatio: false,
    scales: { x: { display: false }, y: { display: false } },
    plugins: { legend: { display: false }, tooltip: { enabled: false } },
    elements: { line: { tension: 0.3 } }
  }), []);

  return (
    <div style={{ width: '100%', height: 48 }}>
      <Line data={chartData} options={opts} />
    </div>
  );
}
