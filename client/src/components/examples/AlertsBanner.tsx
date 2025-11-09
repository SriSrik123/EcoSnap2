import { AlertsBanner } from "../AlertsBanner";

export default function AlertsBannerExample() {
  const mockAlerts = [
    {
      type: "aqi" as const,
      title: "Poor Air Quality Alert",
      description: "AQI in your area is 145. Consider limiting outdoor activities.",
    },
    {
      type: "fire" as const,
      title: "Wildfire Warning",
      description: "Active wildfire 15 miles northwest. Stay informed and prepared.",
    },
  ];

  return (
    <div className="max-w-2xl p-6">
      <AlertsBanner alerts={mockAlerts} />
    </div>
  );
}
