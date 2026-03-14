"use client";

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Filler
} from "chart.js";
import { Line } from "react-chartjs-2";

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Filler);

export function ActivityLineChart({
  labels,
  messages,
  activeUsers
}: {
  labels: string[];
  messages: number[];
  activeUsers: number[];
}) {
  return (
    <Line
      data={{
        labels,
        datasets: [
          {
            label: "الرسائل",
            data: messages,
            borderColor: "#1dd3b0",
            backgroundColor: "rgba(29,211,176,0.18)",
            fill: true,
            tension: 0.35
          },
          {
            label: "الأعضاء النشطون",
            data: activeUsers,
            borderColor: "#ffb86b",
            backgroundColor: "rgba(255,184,107,0.12)",
            fill: true,
            tension: 0.35
          }
        ]
      }}
      options={{
        responsive: true,
        plugins: {
          legend: {
            labels: { color: "#dbe4ff" }
          }
        },
        scales: {
          x: {
            ticks: { color: "#94a3b8" },
            grid: { color: "rgba(148,163,184,0.08)" }
          },
          y: {
            ticks: { color: "#94a3b8" },
            grid: { color: "rgba(148,163,184,0.08)" }
          }
        }
      }}
    />
  );
}

