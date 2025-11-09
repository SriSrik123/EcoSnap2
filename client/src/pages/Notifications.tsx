import { useState } from "react";
import { Shield, Trophy, Star, MapPin } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { VerificationModal } from "@/components/VerificationModal";

//todo: remove mock functionality
const mockNotifications = [
  {
    id: "1",
    type: "verification",
    icon: Shield,
    title: "Verification Request",
    description: "Please verify a pollution report 0.5 miles away",
    time: "5 min ago",
    unread: true,
    reportId: "mock-report-1",
    reportTitle: "Plastic Waste in Park",
    reportDescription: "Large amounts of plastic bottles and bags found near the playground area.",
    reportImageUrl: "https://images.unsplash.com/photo-1621451537084-482c73073a0f?w=800&auto=format&fit=crop"
  },
  {
    id: "2",
    type: "points",
    icon: Trophy,
    title: "Points Earned",
    description: "You earned 50 points for documenting a rare plant!",
    time: "2 hours ago",
    unread: true,
  },
  {
    id: "3",
    type: "badge",
    icon: Star,
    title: "Badge Unlocked",
    description: "You've unlocked the 'Plant Expert' badge",
    time: "1 day ago",
    unread: false,
  },
  {
    id: "4",
    type: "nearby",
    icon: MapPin,
    title: "Nearby Report",
    description: "New pollution report near your location",
    time: "2 days ago",
    unread: false,
  },
];

const typeColors = {
  verification: "text-slate-600 dark:text-slate-400",
  points: "text-emerald-600 dark:text-emerald-400",
  badge: "text-yellow-600 dark:text-yellow-400",
  nearby: "text-blue-600 dark:text-blue-400",
};

export default function Notifications() {
  const [verificationModalOpen, setVerificationModalOpen] = useState(false);
  const [selectedReport, setSelectedReport] = useState<{
    id: string;
    title: string;
    description: string;
    imageUrl?: string;
  } | null>(null);

  const handleNotificationClick = (notification: any) => {
    // Only open verification modal for verification type notifications
    if (notification.type === "verification") {
      setSelectedReport({
        id: notification.reportId,
        title: notification.reportTitle,
        description: notification.reportDescription,
        imageUrl: notification.reportImageUrl
      });
      setVerificationModalOpen(true);
    }
  };

  return (
    <div className="p-6 max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-2" data-testid="text-page-title">Notifications</h1>
        <p className="text-muted-foreground" data-testid="text-page-subtitle">
          Stay updated on your eco-activities
        </p>
      </div>

      <div className="space-y-3">
        {mockNotifications.map((notification) => {
          const Icon = notification.icon;
          const isClickable = notification.type === "verification";
          
          return (
            <Card
              key={notification.id}
              className={`hover-elevate ${notification.unread ? 'bg-primary/5' : ''} ${isClickable ? 'cursor-pointer' : ''}`}
              onClick={() => handleNotificationClick(notification)}
              data-testid={`notification-${notification.id}`}
            >
              <CardContent className="flex items-start gap-4 p-4">
                <div className={`p-2 rounded-full bg-muted ${typeColors[notification.type as keyof typeof typeColors]}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <div className="flex-1">
                  <div className="flex items-start justify-between">
                    <h3 className="font-semibold" data-testid="notification-title">{notification.title}</h3>
                    {notification.unread && (
                      <Badge variant="default" className="ml-2 h-2 w-2 rounded-full p-0" data-testid="badge-unread" />
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground mt-1" data-testid="notification-description">
                    {notification.description}
                  </p>
                  <p className="text-xs text-muted-foreground mt-2" data-testid="notification-time">
                    {notification.time}
                  </p>
                  {isClickable && (
                    <p className="text-xs text-primary mt-2" data-testid="text-click-to-verify">
                      Click to verify →
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {selectedReport && (
        <VerificationModal
          open={verificationModalOpen}
          onOpenChange={setVerificationModalOpen}
          reportId={selectedReport.id}
          reportTitle={selectedReport.title}
          reportDescription={selectedReport.description}
          reportImageUrl={selectedReport.imageUrl}
        />
      )}
    </div>
  );
}
