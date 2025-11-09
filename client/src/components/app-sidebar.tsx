import {
  Home,
  Map,
  Leaf,
  Trophy,
  Bell,
  User,
  Users,
  Settings,
  Plus,
  Info,
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarFooter,
} from "@/components/ui/sidebar";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { ClassificationModal } from "@/components/ClassificationModal";
import { ReportModal } from "@/components/ReportModal";

const menuItems = [
  { title: "Home", url: "/", icon: Home, testId: "nav-home" },
  { title: "Map", url: "/map", icon: Map, testId: "nav-map" },
  { title: "EcoDex", url: "/ecodex", icon: Leaf, testId: "nav-ecodex" },
  { title: "Leaderboard", url: "/leaderboard", icon: Trophy, testId: "nav-leaderboard" },
  { title: "Friends", url: "/friends", icon: Users, testId: "nav-friends" },
  { title: "Notifications", url: "/notifications", icon: Bell, testId: "nav-notifications" },
  { title: "Profile", url: "/profile", icon: User, testId: "nav-profile" },
  { title: "Settings", url: "/settings", icon: Settings, testId: "nav-settings" },
  { title: "About", url: "/about", icon: Info, testId: "nav-about" },
];

export function AppSidebar() {
  const [location] = useLocation();
  const [classificationModalOpen, setClassificationModalOpen] = useState(false);
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [selectedClassification, setSelectedClassification] = useState<"pollution" | "plant" | undefined>(undefined);

  const handleClassificationSelect = (classification: "pollution" | "plant") => {
    setSelectedClassification(classification);
    setClassificationModalOpen(false);
    setReportModalOpen(true);
  };

  const handleReportModalClose = (open: boolean) => {
    setReportModalOpen(open);
    if (!open) {
      setSelectedClassification(undefined);
    }
  };

  return (
    <Sidebar className="backdrop-blur-xl bg-sidebar/80">
      <SidebarContent>
        <SidebarGroup>
          <div className="px-4 py-6">
            <h1 className="text-2xl font-bold text-primary flex items-center gap-2">
              <Leaf className="w-6 h-6" />
              EcoSnap
            </h1>
          </div>
          <SidebarGroupContent>
            <SidebarMenu>
              {menuItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton
                    asChild
                    isActive={location === item.url}
                    data-testid={item.testId}
                    className="hover-elevate"
                  >
                    <Link href={item.url}>
                      <item.icon className="w-5 h-5" />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="p-4">
        <Button
          size="lg"
          className="w-full gap-2 bg-blue-600 hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-700 text-white"
          onClick={() => setClassificationModalOpen(true)}
          data-testid="button-add-report"
        >
          <Plus className="w-5 h-5" />
          New Report
        </Button>
      </SidebarFooter>

      <ClassificationModal 
        open={classificationModalOpen} 
        onOpenChange={setClassificationModalOpen}
        onSelectClassification={handleClassificationSelect}
      />
      
      <ReportModal 
        open={reportModalOpen} 
        onOpenChange={handleReportModalClose}
        preselectedClassification={selectedClassification}
      />
    </Sidebar>
  );
}
