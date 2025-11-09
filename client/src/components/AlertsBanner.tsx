import { AlertTriangle, Wind, Flame } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

interface AlertData {
  type: "fire" | "aqi" | "pollen";
  title: string;
  description: string;
}

interface AlertsBannerProps {
  alerts: AlertData[];
}

const alertIcons = {
  fire: Flame,
  aqi: Wind,
  pollen: AlertTriangle,
};

export function AlertsBanner({ alerts }: AlertsBannerProps) {
  if (alerts.length === 0) return null;

  return (
    <div className="space-y-4" data-testid="alerts-banner">
      {alerts.map((alert, index) => {
        const Icon = alertIcons[alert.type];
        return (
          <Alert
            key={index}
            className="bg-amber-100 dark:bg-amber-950 border-amber-300 dark:border-amber-700 rounded-2xl"
            data-testid={`alert-${alert.type}`}
          >
            <Icon className="h-5 w-5 text-amber-700 dark:text-amber-400" />
            <AlertTitle className="text-amber-900 dark:text-amber-100" data-testid="alert-title">
              {alert.title}
            </AlertTitle>
            <AlertDescription className="text-amber-800 dark:text-amber-200" data-testid="alert-description">
              {alert.description}
            </AlertDescription>
          </Alert>
        );
      })}
    </div>
  );
}
