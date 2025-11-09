import { useState, useEffect, useRef } from "react";
import { Filter, Leaf, Navigation } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { APIProvider, Map as GoogleMap, AdvancedMarker, useMap } from "@vis.gl/react-google-maps";
import { useQuery } from "@tanstack/react-query";
import { getReports, Report } from "@/lib/firebase";
import { PostCard } from "@/components/PostCard";
import { useToast } from "@/hooks/use-toast";

function MapContent({ 
  filteredPins, 
  selectedFilter, 
  isLoading,
  onPinClick,
  userLocation
}: { 
  filteredPins: any[], 
  selectedFilter: string, 
  isLoading: boolean,
  onPinClick: (report: any) => void,
  userLocation: { lat: number, lng: number } | null
}) {
  const map = useMap();
  const lastFitKey = useRef<string | null>(null);

  useEffect(() => {
    if (map && filteredPins.length > 0) {
      // Create a key based on filter + data to detect changes
      const currentKey = `${selectedFilter}-${filteredPins.length}-${filteredPins.map(p => p.id).join(',')}`;
      
      if (lastFitKey.current !== currentKey) {
        const bounds = new google.maps.LatLngBounds();
        filteredPins.forEach(pin => {
          bounds.extend({ lat: pin.latitude!, lng: pin.longitude! });
        });
        map.fitBounds(bounds, { padding: 50 });
        lastFitKey.current = currentKey;
      }
    }
  }, [map, filteredPins, selectedFilter]);

  // Center on user location when requested
  useEffect(() => {
    if (map && userLocation) {
      map.panTo(userLocation);
      map.setZoom(15);
    }
  }, [map, userLocation]);

  return (
    <>
      {!isLoading && filteredPins.map((report) => (
        <AdvancedMarker
          key={report.id}
          position={{ lat: report.latitude!, lng: report.longitude! }}
          title={report.title}
          onClick={() => onPinClick(report)}
        >
          <div
            className="w-8 h-8 rounded-full flex items-center justify-center text-white font-bold shadow-lg border-2 cursor-pointer hover:scale-110 transition-transform"
            style={{
              backgroundColor: report.classification === "pollution" ? "#64748b" : "#16a34a",
              borderColor: report.classification === "pollution" ? "#475569" : "#15803d",
            }}
            data-testid={`map-pin-${report.id}`}
          >
            {report.classification === "pollution" ? "P" : <Leaf className="w-4 h-4" />}
          </div>
        </AdvancedMarker>
      ))}
      
      {/* User location marker */}
      {userLocation && (
        <AdvancedMarker
          position={userLocation}
          title="Your Location"
        >
          <div className="w-4 h-4 rounded-full bg-blue-500 border-2 border-white shadow-lg" />
        </AdvancedMarker>
      )}
    </>
  );
}

export default function Map() {
  const [selectedFilter, setSelectedFilter] = useState("all");
  const [selectedReport, setSelectedReport] = useState<any>(null);
  const [userLocation, setUserLocation] = useState<{ lat: number, lng: number } | null>(null);
  const [isGettingLocation, setIsGettingLocation] = useState(false);
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || "";
  const { toast } = useToast();

  // Fetch reports from Firebase
  const { data: reports = [], isLoading } = useQuery({
    queryKey: ["/api/reports"],
    queryFn: async () => {
      const allReports = await getReports(100);
      return allReports.filter(report => report.latitude != null && report.longitude != null);
    }
  });

  const filteredPins = reports.filter((report) => {
    if (selectedFilter === "all") return true;
    if (selectedFilter === "pollution") return report.classification === "pollution";
    if (selectedFilter === "plant") return report.classification === "plant";
    return true;
  });

  const handleGoToMyLocation = () => {
    setIsGettingLocation(true);
    
    if (!navigator.geolocation) {
      toast({
        title: "Error",
        description: "Geolocation is not supported by your browser",
        variant: "destructive",
      });
      setIsGettingLocation(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const location = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        };
        setUserLocation(location);
        setIsGettingLocation(false);
        toast({
          title: "Location Found",
          description: "Map centered on your location",
        });
      },
      (error) => {
        console.error("Error getting location:", error);
        toast({
          title: "Error",
          description: "Could not get your location. Please enable location services.",
          variant: "destructive",
        });
        setIsGettingLocation(false);
      }
    );
  };

  if (!apiKey) {
    return (
      <div className="h-screen w-full flex items-center justify-center">
        <Card className="p-8 max-w-md">
          <h2 className="text-xl font-bold mb-2">Map Unavailable</h2>
          <p className="text-muted-foreground">
            Google Maps API key is not configured. Please add VITE_GOOGLE_MAPS_API_KEY to your environment.
          </p>
        </Card>
      </div>
    );
  }

  return (
    <div className="h-screen w-full relative">
      <APIProvider apiKey={apiKey}>
        <GoogleMap
          mapId="greenview-map-id"
          defaultCenter={{ lat: 39.9526, lng: -75.1652 }}
          defaultZoom={11}
          gestureHandling="greedy"
          disableDefaultUI={false}
          style={{ width: "100%", height: "100%" }}
        >
          <MapContent 
            filteredPins={filteredPins} 
            selectedFilter={selectedFilter} 
            isLoading={isLoading}
            onPinClick={setSelectedReport}
            userLocation={userLocation}
          />
        </GoogleMap>
      </APIProvider>

      {/* Location Button */}
      <Button
        onClick={handleGoToMyLocation}
        disabled={isGettingLocation}
        className="absolute bottom-6 left-6 rounded-full w-12 h-12 p-0 shadow-lg"
        data-testid="button-my-location"
      >
        <Navigation className={`w-5 h-5 ${isGettingLocation ? 'animate-spin' : ''}`} />
      </Button>

      {/* Floating Filter Panel */}
      <Card className="absolute top-6 right-6 p-4 backdrop-blur-xl bg-card/90 rounded-2xl space-y-4 w-64" data-testid="card-map-filters">
        <div className="flex items-center gap-2 font-semibold">
          <Filter className="w-4 h-4" />
          <span>Filters</span>
        </div>

        <div className="space-y-3">
          <div>
            <label className="text-sm font-medium mb-2 block">Classification</label>
            <Select value={selectedFilter} onValueChange={setSelectedFilter}>
              <SelectTrigger data-testid="select-classification">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Reports ({reports.length})</SelectItem>
                <SelectItem value="pollution">Pollution Only ({reports.filter(r => r.classification === "pollution").length})</SelectItem>
                <SelectItem value="plant">Plants Only ({reports.filter(r => r.classification === "plant").length})</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Legend */}
        <div className="pt-4 border-t space-y-2">
          <p className="text-xs font-semibold text-muted-foreground">Legend</p>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded-full bg-slate-600 dark:bg-slate-500" />
            <span className="text-xs">Pollution</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded-full bg-green-600 dark:bg-green-500" />
            <span className="text-xs">Plants</span>
          </div>
        </div>

        {isLoading && (
          <div className="pt-4 border-t">
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <div className="w-3 h-3 border-2 border-primary border-t-transparent rounded-full animate-spin" />
              Loading reports...
            </div>
          </div>
        )}
      </Card>

      {/* Post Detail Modal */}
      <Dialog open={!!selectedReport} onOpenChange={(open) => !open && setSelectedReport(null)}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Report Details</DialogTitle>
          </DialogHeader>
          {selectedReport && (
            <PostCard
              id={selectedReport.id}
              classification={selectedReport.classification}
              imageUrl={selectedReport.imageUrl}
              username={selectedReport.username}
              userId={selectedReport.userId}
              userAvatar={selectedReport.userPhotoURL}
              timestamp={selectedReport.createdAt?.toDate?.()?.toISOString() || new Date().toISOString()}
              title={selectedReport.title}
              description={selectedReport.description}
              location={selectedReport.location}
              severity={selectedReport.severity}
              rarity={selectedReport.rarity}
              trustScore={selectedReport.trustScore || 1}
              likes={selectedReport.likes || 0}
              comments={selectedReport.comments || 0}
              speciesName={selectedReport.speciesName}
              scientificName={selectedReport.scientificName}
              family={selectedReport.family}
              nativeRegion={selectedReport.nativeRegion}
              habitat={selectedReport.habitat}
              pollutionType={selectedReport.pollutionType}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
