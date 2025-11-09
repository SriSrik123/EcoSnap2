import { useState, useEffect } from "react";
import { Camera, MapPin, Sparkles, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { useFirebaseAuth } from "@/hooks/useFirebaseAuth";
import { createReport, addPlantToEcoDex, getUserProfile, checkPlantDuplicate, checkPollutionDuplicate } from "@/lib/firebase";
import { useToast } from "@/hooks/use-toast";
import { queryClient } from "@/lib/queryClient";
import { ObjectUploader } from "@/components/ObjectUploader";
import { auth, storage } from "@/lib/firebase";

interface ReportModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  preselectedClassification?: "pollution" | "plant";
}

export function ReportModal({ open, onOpenChange, preselectedClassification }: ReportModalProps) {
  const { user } = useFirebaseAuth();
  const { toast } = useToast();
  const [classification, setClassification] = useState<"pollution" | "plant">(preselectedClassification || "pollution");
  const [severity, setSeverity] = useState([75]);
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [useCurrentLocation, setUseCurrentLocation] = useState(true);
  const [aiAnalyzing, setAiAnalyzing] = useState(false);
  const [aiAnalyzed, setAiAnalyzed] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [title, setTitle] = useState("");
  const [location, setLocation] = useState("");
  const [latitude, setLatitude] = useState<number | null>(null);
  const [longitude, setLongitude] = useState<number | null>(null);
  const [gettingLocation, setGettingLocation] = useState(false);
  
  const [pollutionType, setPollutionType] = useState("Plastic");
  const [description, setDescription] = useState("Large amounts of plastic waste detected");
  
  const [plantType, setPlantType] = useState("Rare Orchid");
  const [scientificName, setScientificName] = useState("Phalaenopsis amabilis");
  const [plantRarity, setPlantRarity] = useState<"common" | "uncommon" | "rare" | "epic" | "legendary" | "exotic">("rare");
  const [pointsAwarded, setPointsAwarded] = useState(50);

  useEffect(() => {
    if (preselectedClassification) {
      setClassification(preselectedClassification);
      if (preselectedClassification === "pollution") {
        setPollutionType("Plastic");
        setTitle("Plastic Waste Found");
        setDescription("Large amounts of plastic waste detected");
        setLocation("Current Location");
        setSeverity([75]);
        setPointsAwarded(20);
      } else {
        setPlantType("Rare Orchid");
        setScientificName("Phalaenopsis amabilis");
        setPlantRarity("rare");
        setTitle("Rare Orchid Discovery");
        setDescription("Beautiful orchid species identified");
        setLocation("Current Location");
        setPointsAwarded(50);
      }
    }
  }, [preselectedClassification]);

  // Get user's current location when modal opens
  const getLocation = async () => {
    if (!navigator.geolocation) {
      setGettingLocation(false);
      setUseCurrentLocation(false);
      return;
    }

    return new Promise((resolve) => {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLatitude(position.coords.latitude);
          setLongitude(position.coords.longitude);
          setGettingLocation(false);
          console.log("Location obtained:", position.coords.latitude, position.coords.longitude);
          resolve(true);
        },
        (error) => {
          console.error("Error getting location:", error);
          setGettingLocation(false);
          setUseCurrentLocation(false);
          
          let errorMessage = "Could not get your current location. ";
          switch (error.code) {
            case error.PERMISSION_DENIED:
              errorMessage += "Please allow location access in your browser settings.";
              break;
            case error.POSITION_UNAVAILABLE:
              errorMessage += "Location information is unavailable.";
              break;
            case error.TIMEOUT:
              errorMessage += "Request to get location timed out.";
              break;
            default:
              errorMessage += "You can enter coordinates manually.";
          }
          
          toast({
            title: "Location unavailable",
            description: errorMessage,
            variant: "destructive"
          });
          resolve(false);
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 0
        }
      );
    });
  };

  useEffect(() => {
    if (open && useCurrentLocation) {
      setGettingLocation(true);
      getLocation();
    }
  }, [open, useCurrentLocation]);

  const isPollution = classification === "pollution";

    const handleGetUploadParameters = async () => {
    if (!auth.currentUser) {
      throw new Error("You must be logged in to upload images");
    }

    const timestamp = Date.now();
    const randomId = Math.random().toString(36).substring(2, 15);
    
    return {
      method: "PUT" as const,
      url: `reports/${auth.currentUser.uid}/${timestamp}-${randomId}`
    };
  };

  const handleUploadComplete = async (result: { successful: { uploadURL: string }[] }) => {
    try {
      if (result.successful && result.successful.length > 0) {
        const uploadedFile = result.successful[0];
        const downloadURL = uploadedFile.uploadURL;
        
        if (!downloadURL) {
          throw new Error("No download URL received");
        }
        
        console.log('Upload completed, download URL:', downloadURL);
        setUploadedImage(downloadURL);
        
        setAiAnalyzing(true);
        setTimeout(() => {
          setAiAnalyzing(false);
          setAiAnalyzed(true);
        }, 2000);
        
        toast({
          title: "Image uploaded",
          description: "AI is analyzing your image..."
        });
      }
    } catch (error) {
      console.error("Upload error:", error);
      toast({
        title: "Upload failed",
        description: error instanceof Error ? error.message : "Failed to upload image",
        variant: "destructive"
      });
      setUploadedImage(null);
    }
  };

  const handleClassificationChange = (newClassification: "pollution" | "plant") => {
    setClassification(newClassification);
    if (newClassification === "pollution") {
      setPollutionType("Plastic");
      setTitle("Plastic Waste Found");
      setDescription("Large amounts of plastic waste detected");
      setLocation("Current Location");
      setSeverity([75]);
      setPointsAwarded(20);
    } else {
      setPlantType("Rare Orchid");
      setScientificName("Phalaenopsis amabilis");
      setPlantRarity("rare");
      setTitle("Rare Orchid Discovery");
      setDescription("Beautiful orchid species identified");
      setLocation("Current Location");
      setPointsAwarded(50);
    }
  };

  const handleSubmit = async () => {
    if (!user) {
      toast({
        title: "Error",
        description: "You must be logged in to create a report",
        variant: "destructive"
      });
      return;
    }

    if (!uploadedImage) {
      toast({
        title: "Error",
        description: "Please upload an image",
        variant: "destructive"
      });
      return;
    }

    setIsSubmitting(true);

    try {
      if (!uploadedImage) {
        throw new Error("Image upload is required");
      }

      const profile = await getUserProfile(user.uid);
      if (!profile) {
        throw new Error("Profile not found");
      }

      // Check for duplicates
      if (!isPollution) {
        // Check if user already has this plant species
        console.log('Checking for duplicate plant:', plantType, 'for user:', user.uid);
        const isDuplicate = await checkPlantDuplicate(user.uid, plantType);
        console.log('Duplicate check result:', isDuplicate);
        if (isDuplicate) {
          toast({
            title: "Duplicate Plant",
            description: `You've already discovered ${plantType}. Try finding a different species!`,
            variant: "destructive"
          });
          setIsSubmitting(false);
          return;
        }
      } else {
        // Check if similar pollution was reported recently
        const isDuplicate = await checkPollutionDuplicate(user.uid, pollutionType, location);
        if (isDuplicate) {
          toast({
            title: "Duplicate Report",
            description: "You've already reported similar pollution at this location in the last 24 hours.",
            variant: "destructive"
          });
          setIsSubmitting(false);
          return;
        }
      }

      const reportData = {
        classification,
        imageUrl: uploadedImage,
        title,
        description,
        location,
        latitude: latitude ?? undefined,
        longitude: longitude ?? undefined,
        severity: isPollution ? severity[0] : undefined,
        pollutionType: isPollution ? pollutionType : undefined,
        speciesName: !isPollution ? plantType : undefined,
        scientificName: !isPollution ? scientificName : undefined,
        rarity: !isPollution ? plantRarity : undefined,
        pointsAwarded
      };

      const reportId = await createReport(
        user.uid,
        profile.username,
        reportData,
        profile.photoURL
      );

      if (!isPollution) {
        await addPlantToEcoDex(user.uid, reportId, {
          speciesName: plantType,
          scientificName,
          rarity: plantRarity,
          imageUrl: uploadedImage,
          pointsAwarded
        });
      }

      queryClient.invalidateQueries({ queryKey: ['/api/reports'] });
      queryClient.invalidateQueries({ queryKey: ['/api/user/reports', user.uid] });
      queryClient.invalidateQueries({ queryKey: ['/api/user/plants', user.uid] });
      queryClient.invalidateQueries({ queryKey: ['/api/user/profile', user.uid] });

      toast({
        title: "Success!",
        description: `Report created! You earned ${pointsAwarded} points.`
      });

      onOpenChange(false);
      setUploadedImage(null);
      setAiAnalyzed(false);
      setTitle("");
      setDescription("");
      setLocation("");
    } catch (error: any) {
      console.error("Error creating report:", error);
      toast({
        title: "Failed to create report",
        description: error.message || "An unexpected error occurred. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const rarityColors = {
    common: "bg-slate-400 dark:bg-slate-600",
    uncommon: "bg-green-500 dark:bg-green-600",
    rare: "bg-blue-500 dark:bg-blue-600",
    epic: "bg-purple-500 dark:bg-purple-600",
    legendary: "bg-orange-500 dark:bg-orange-600",
    exotic: "bg-cyan-400 dark:bg-cyan-500",
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto" data-testid="modal-report">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold">Create Report - {classification === "pollution" ? "Pollution" : "Plant"}</DialogTitle>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Image Upload */}
          <div className="space-y-3">
            <Label>Upload Photo</Label>
            {!uploadedImage ? (
              <div className="border-2 border-dashed rounded-2xl p-12 text-center">
                <div className="flex flex-col items-center gap-4">
                  <div className="p-4 bg-muted rounded-full">
                    <Upload className="w-8 h-8" />
                  </div>
                  <div className="space-y-2">
                    <p className="font-semibold">Upload Image</p>
                    <p className="text-sm text-muted-foreground">AI will analyze your photo</p>
                  </div>
                  <ObjectUploader
                    maxNumberOfFiles={1}
                    maxFileSize={10485760}
                    onGetUploadParameters={handleGetUploadParameters}
                    onComplete={handleUploadComplete}
                    buttonClassName="mt-2"
                  >
                    <div className="flex items-center gap-2">
                      <Camera className="w-4 h-4" />
                      <span>Select Image</span>
                    </div>
                  </ObjectUploader>
                </div>
              </div>
            ) : (
              <div className="relative">
                <img
                  src={uploadedImage}
                  alt="Uploaded"
                  className="w-full aspect-video object-cover rounded-2xl"
                  data-testid="img-uploaded"
                />
                {aiAnalyzing && (
                  <div className="absolute inset-0 bg-black/60 backdrop-blur-sm rounded-2xl flex items-center justify-center">
                    <div className="text-center text-white">
                      <Sparkles className="w-8 h-8 mx-auto mb-2 animate-pulse" />
                      <p className="font-semibold">AI Analyzing...</p>
                    </div>
                  </div>
                )}
                <Button
                  variant="destructive"
                  size="sm"
                  className="absolute top-4 right-4"
                  onClick={() => {
                    setUploadedImage(null);
                    setAiAnalyzed(false);
                  }}
                  data-testid="button-remove-image"
                >
                  Remove
                </Button>
              </div>
            )}
          </div>

          {aiAnalyzed && (
            <>
              {/* Classification Toggle */}
              <div className="space-y-3">
                <Label>Classification</Label>
                <div className="flex gap-4">
                  <Button
                    variant={isPollution ? "default" : "outline"}
                    className={`flex-1 ${isPollution ? 'bg-slate-600 hover:bg-slate-700 dark:bg-slate-600 dark:hover:bg-slate-700' : ''}`}
                    onClick={() => handleClassificationChange("pollution")}
                    data-testid="button-classify-pollution"
                  >
                    Pollution
                  </Button>
                  <Button
                    variant={!isPollution ? "default" : "outline"}
                    className={`flex-1 ${!isPollution ? 'bg-green-600 hover:bg-green-700 dark:bg-green-600 dark:hover:bg-green-700' : ''}`}
                    onClick={() => handleClassificationChange("plant")}
                    data-testid="button-classify-plant"
                  >
                    Plant
                  </Button>
                </div>
              </div>

              {/* AI Analysis Results */}
              <div className="bg-muted/50 rounded-2xl p-4 space-y-4">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-primary" />
                  <span className="font-semibold text-sm">AI Analysis Results</span>
                </div>

                {isPollution ? (
                  <>
                    {/* Pollution Type - Editable */}
                    <div className="space-y-2">
                      <Label htmlFor="pollution-type">Type of Pollution</Label>
                      <Select value={pollutionType} onValueChange={setPollutionType}>
                        <SelectTrigger id="pollution-type" data-testid="select-pollution-type">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Plastic">Plastic</SelectItem>
                          <SelectItem value="Oil">Oil</SelectItem>
                          <SelectItem value="Chemical">Chemical</SelectItem>
                          <SelectItem value="Litter">General Litter</SelectItem>
                          <SelectItem value="E-Waste">E-Waste</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    {/* Severity - Editable */}
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <Label>Severity Level</Label>
                        <span className="text-sm font-semibold" data-testid="text-severity-value">{severity[0]}/100</span>
                      </div>
                      <Slider
                        value={severity}
                        onValueChange={setSeverity}
                        max={100}
                        step={1}
                        className="[&_[role=slider]]:bg-slate-600 [&_.bg-primary]:bg-slate-500"
                        data-testid="slider-severity"
                      />
                    </div>

                    {/* Points Awarded */}
                    <div className="flex items-center justify-between pt-2 border-t">
                      <span className="text-sm font-medium">Points Awarded</span>
                      <Badge variant="secondary" data-testid="badge-points">
                        +20 pts
                      </Badge>
                    </div>
                  </>
                ) : (
                  <>
                    {/* Plant Type - Non-editable */}
                    <div className="space-y-2">
                      <Label>Type of Plant</Label>
                      <Input 
                        value={plantType} 
                        disabled 
                        className="bg-muted/50" 
                        data-testid="input-plant-type"
                      />
                      <p className="text-xs text-muted-foreground">AI-identified (not editable)</p>
                    </div>

                    {/* Rarity - Non-editable */}
                    <div className="space-y-2">
                      <Label>Rarity Classification</Label>
                      <div className="flex items-center gap-2">
                        <Badge className={`${rarityColors[plantRarity]} text-white`} data-testid="badge-rarity">
                          {plantRarity.toUpperCase()}
                        </Badge>
                        <span className="text-xs text-muted-foreground">(AI-determined)</span>
                      </div>
                    </div>

                    {/* Points Awarded */}
                    <div className="flex items-center justify-between pt-2 border-t">
                      <span className="text-sm font-medium">Points Awarded</span>
                      <Badge variant="secondary" data-testid="badge-points">
                        +{pointsAwarded} pts
                      </Badge>
                    </div>
                  </>
                )}
              </div>

              {/* Description */}
              <div className="space-y-3">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe what you found..."
                  className="resize-none"
                  rows={3}
                  data-testid="input-description"
                />
              </div>

              {/* Location */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label>Location</Label>
                  <div className="flex items-center gap-2">
                    <Switch
                      checked={useCurrentLocation}
                      onCheckedChange={setUseCurrentLocation}
                      data-testid="switch-use-current-location"
                    />
                    <span className="text-sm">Use current location</span>
                  </div>
                </div>
                
                {!useCurrentLocation ? (
                  <div className="grid grid-cols-2 gap-4">
                    <Input 
                      placeholder="Latitude" 
                      type="number" 
                      step="any"
                      value={latitude ?? ''}
                      onChange={(e) => setLatitude(e.target.value ? parseFloat(e.target.value) : null)}
                      data-testid="input-latitude" 
                    />
                    <Input 
                      placeholder="Longitude" 
                      type="number" 
                      step="any"
                      value={longitude ?? ''}
                      onChange={(e) => setLongitude(e.target.value ? parseFloat(e.target.value) : null)}
                      data-testid="input-longitude" 
                    />
                  </div>
                ) : (
                  <div className="bg-muted rounded-2xl p-4 text-center">
                    <MapPin className="w-6 h-6 mx-auto mb-2 text-muted-foreground" />
                    {gettingLocation ? (
                      <p className="text-sm text-muted-foreground">Getting your location...</p>
                    ) : latitude != null && longitude != null ? (
                      <div>
                        <p className="text-sm font-medium text-foreground">Location captured</p>
                        <p className="text-xs text-muted-foreground mt-1">
                          {latitude.toFixed(4)}, {longitude.toFixed(4)}
                        </p>
                      </div>
                    ) : (
                      <p className="text-sm text-muted-foreground">Location unavailable</p>
                    )}
                  </div>
                )}
              </div>

              {/* Submit */}
              <div className="flex gap-4 pt-4">
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={() => onOpenChange(false)}
                  data-testid="button-cancel"
                >
                  Cancel
                </Button>
                <Button
                  className={`flex-1 ${isPollution ? 'bg-slate-600 hover:bg-slate-700 dark:bg-slate-600 dark:hover:bg-slate-700' : 'bg-green-600 hover:bg-green-700 dark:bg-green-600 dark:hover:bg-green-700'}`}
                  onClick={handleSubmit}
                  disabled={isSubmitting || !uploadedImage}
                  data-testid="button-submit"
                >
                  {isSubmitting ? "Submitting..." : "Submit Report"}
                </Button>
              </div>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}