import React from "react";
import { Bar, Doughnut } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
} from "chart.js";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

const AnalyticsCharts = ({ jobs }) => {
  const newApplications = jobs.length;
  const interviewsScheduled = jobs.filter((job) => job.interviewDate).length;
  const offers = jobs.filter((job) => job.status === "Offer").length;

  const barData = {
    labels: ["New Applications", "Interviews", "Offers"],
    datasets: [
      {
        label: "Applications",
        data: [newApplications, interviewsScheduled, offers],
        backgroundColor: "#00cfff",
        borderRadius: 6,
      },
    ],
  };

  const doughnutData = {
    labels: ["New", "Interviews", "Offers"],
    datasets: [
      {
        data: [newApplications, interviewsScheduled, offers],
        backgroundColor: ["#00cfff", "#44cc44", "#ffaa33"],
        borderColor: "#1c1f2e",
        borderWidth: 4,
        cutout: "65%", // Creates the donut hole
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "bottom",
        labels: {
          color: "#ffffff",
        },
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          color: "#ffffff",
        },
        grid: {
          color: "#333333",
        },
      },
      x: {
        ticks: {
          color: "#ffffff",
        },
        grid: {
          color: "#333333",
        },
      },
    },
  };

  return (
    <div
      style={{
        backgroundColor: "#1e2235",
        padding: "20px",
        borderRadius: "10px",
        marginTop: "20px",
      }}
    >
      <h3 style={{ color: "#ffffff", marginBottom: "20px" }}>Analytics Overview</h3>
      <div style={{ display: "flex", gap: "20px", flexWrap: "wrap" }}>
        <div style={{ flex: 1, minWidth: "300px", height: "300px" }}>
          <Bar data={barData} options={chartOptions} />
        </div>
        <div style={{ flex: 1, minWidth: "300px", height: "300px" }}>
          <Doughnut data={doughnutData} options={chartOptions} />
        </div>
      </div>
    </div>
  );
};

export default AnalyticsCharts;
