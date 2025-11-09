import { AppSidebar } from "../app-sidebar";
import { SidebarProvider } from "@/components/ui/sidebar";

export default function AppSidebarExample() {
  const style = {
    "--sidebar-width": "16rem",
  };

  return (
    <SidebarProvider style={style as React.CSSProperties}>
      <div className="flex h-screen w-full">
        <AppSidebar />
        <main className="flex-1 overflow-auto p-6">
          <h2 className="text-2xl font-bold">Sidebar Navigation Example</h2>
          <p className="text-muted-foreground mt-2">
            Click on different navigation items to see the active state
          </p>
        </main>
      </div>
    </SidebarProvider>
  );
}
