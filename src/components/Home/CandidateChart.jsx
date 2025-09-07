import React from "react";
import { Doughnut } from "react-chartjs-2";
import "chart.js/auto";

const CandidatesChart = ({ chartData, chartOptions, selectedMonth, setSelectedMonth }) => {
  // Predefined color palette for known labels
  const colorPalette = {
    "Strong Fits": "#2ECC71", // Match backend colors
    "In Review": "#F1C40F",
    "Rejected": "#E74C3C",
  };

  // Check if we have valid data to display
  const hasValidData = () => {
    if (!chartData || !chartData.datasets || !chartData.labels) return false;
    return chartData.datasets[0]?.data?.some((val) => val > 0);
  };

  // Prepare chart data with safety checks
  const prepareChartData = () => {
    // If chartData is completely invalid, return a placeholder
    if (!chartData || !chartData.labels || !chartData.datasets) {
      return {
        labels: ["No Data"],
        datasets: [
          {
            data: [1],
            backgroundColor: ["#e0e0e0"],
            borderWidth: 0,
          },
        ],
      };
    }

    // Use the data from backend or defaults where needed
    return {
      labels: chartData.labels || [],
      datasets: [
        {
          data: chartData.datasets[0]?.data || [],
          backgroundColor:
            chartData.datasets[0]?.backgroundColor ||
            (chartData.labels || []).map((label) => colorPalette[label] || "#AEDFF7"),
          borderWidth: chartData.datasets[0]?.borderWidth || 0,
          hoverOffset: chartData.datasets[0]?.hoverOffset || 4,
          cutout: chartData.datasets[0]?.cutout || "70%",
        },
      ],
    };
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-md flex flex-col items-center w-full">
      <div className="flex justify-between items-center w-full mb-4">
        <h2 className="text-[20px] font-bold">Candidates Evaluation</h2>
        {/* <select
          className="w-[95.5px] h-[28px] border rounded-md bg-white cursor-pointer text-[12px]"
          value={selectedMonth}
          onChange={(e) => setSelectedMonth(e.target.value)}
        >
          {months.map((month) => (
            <option key={month} value={month}>
              {month}
            </option>
          ))}
        </select> */}
      </div>

      <div className="w-[350px] h-[350px] mt-4 flex items-center justify-center">
        {hasValidData() ? (
          <Doughnut data={prepareChartData()} options={chartOptions} />
        ) : (
          <div className="text-gray-500">No candidates data available</div>
        )}
      </div>
    </div>
  );
};

export default CandidatesChart;
