import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import { ThemeProvider, useTheme } from "@/contexts/ThemeContext";
import { Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState, useEffect } from "react";
import { useFirebaseAuth } from "@/hooks/useFirebaseAuth";
import { getUserProfile } from "@/lib/firebase";
import Login from "@/pages/Login";
import ProfileCompletionModal from "@/components/ProfileCompletionModal";
import Home from "@/pages/Home";
import Map from "@/pages/Map";
import EcoDex from "@/pages/EcoDex";
import Leaderboard from "@/pages/Leaderboard";
import Notifications from "@/pages/Notifications";
import Profile from "@/pages/Profile";
import Friends from "@/pages/Friends";
import Settings from "@/pages/Settings";
import About from "@/pages/About";
import AdminUtils from "@/pages/AdminUtils";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/map" component={Map} />
      <Route path="/ecodex" component={EcoDex} />
      <Route path="/leaderboard" component={Leaderboard} />
      <Route path="/notifications" component={Notifications} />
      <Route path="/profile" component={Profile} />
      <Route path="/friends" component={Friends} />
      <Route path="/settings" component={Settings} />
      <Route path="/about" component={About} />
      <Route path="/admin" component={AdminUtils} />
      <Route component={NotFound} />
    </Switch>
  );
}

function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  
  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={toggleTheme}
      data-testid="button-theme-toggle"
      className="hover-elevate"
    >
      {theme === "dark" ? (
        <Sun className="w-5 h-5" />
      ) : (
        <Moon className="w-5 h-5" />
      )}
    </Button>
  );
}

function AppContent() {
  const { user, isLoading, isAuthenticated } = useFirebaseAuth();
  const [hasProfile, setHasProfile] = useState<boolean | null>(null);
  const [checkingProfile, setCheckingProfile] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);
  
  const style = {
    "--sidebar-width": "16rem",
  };

  useEffect(() => {
    let cancelled = false;
    
    async function checkProfile() {
      if (!user) {
        setHasProfile(null);
        setCheckingProfile(false);
        setProfileError(null);
        return;
      }

      const currentUid = user.uid;
      setCheckingProfile(true);
      setProfileError(null);
      
      try {
        const profile = await getUserProfile(currentUid);
        if (!cancelled && user?.uid === currentUid) {
          setHasProfile(!!profile);
        }
      } catch (error: any) {
        console.error("Error checking profile:", error);
        if (!cancelled && user?.uid === currentUid) {
          setProfileError(error.message || "Failed to check profile");
          setHasProfile(null);
        }
      } finally {
        if (!cancelled && user?.uid === currentUid) {
          setCheckingProfile(false);
        }
      }
    }
    
    checkProfile();
    
    return () => {
      cancelled = true;
    };
  }, [user]);

  // Show login page if not authenticated
  if (isLoading || checkingProfile) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Login />;
  }

  // Show error state if profile check failed
  if (profileError) {
    const handleRetry = () => {
      setProfileError(null);
      setCheckingProfile(true);
      getUserProfile(user!.uid)
        .then(profile => {
          setHasProfile(!!profile);
        })
        .catch(error => {
          setProfileError(error.message || "Failed to check profile");
        })
        .finally(() => {
          setCheckingProfile(false);
        });
    };
    
    return (
      <div className="flex items-center justify-center min-h-screen p-4">
        <div className="text-center max-w-md">
          <p className="text-destructive mb-4">Failed to load profile: {profileError}</p>
          <Button onClick={handleRetry} data-testid="button-retry">
            Retry
          </Button>
        </div>
      </div>
    );
  }

  // Show profile completion modal if user doesn't have a profile
  if (user && hasProfile === false) {
    return (
      <ProfileCompletionModal 
        user={user} 
        onComplete={() => setHasProfile(true)}
      />
    );
  }

  return (
    <SidebarProvider style={style as React.CSSProperties}>
      <div className="flex h-screen w-full">
        <AppSidebar />
        <div className="flex flex-col flex-1">
          <header className="flex items-center justify-between gap-2 p-4 border-b sticky top-0 bg-background/95 backdrop-blur-sm z-50">
            <SidebarTrigger data-testid="button-sidebar-toggle" />
            <ThemeToggle />
          </header>
          <main className="flex-1 overflow-auto">
            <Router />
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <TooltipProvider>
          <AppContent />
          <Toaster />
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}
