import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { useFirebaseAuth } from "@/hooks/useFirebaseAuth";
import { getUserPlants, UserPlant, deleteReport } from "@/lib/firebase";
import { useQuery } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Trash2 } from "lucide-react";
import { useState } from "react";
import rareOrchid from "@assets/generated_images/Rare_orchid_flower_close-up_5511b356.png";
import wildflower from "@assets/generated_images/Common_wildflower_meadow_scene_05ca3b03.png";
import tropicalFern from "@assets/generated_images/Tropical_fern_plant_close-up_51298f50.png";

//todo: remove mock functionality
const mockPlants = [
  {
    id: "1",
    imageUrl: rareOrchid,
    name: "Purple Orchid",
    scientificName: "Phalaenopsis amabilis",
    rarity: "rare" as const,
    points: 50,
  },
  {
    id: "2",
    imageUrl: tropicalFern,
    name: "Tropical Fern",
    scientificName: "Nephrolepis exaltata",
    rarity: "uncommon" as const,
    points: 25,
  },
  {
    id: "3",
    imageUrl: wildflower,
    name: "Common Dandelion",
    scientificName: "Taraxacum officinale",
    rarity: "common" as const,
    points: 10,
  },
];

const rarityColors = {
  common: "bg-gray-500/80 dark:bg-gray-600/80 text-white border-gray-600/80 dark:border-gray-700/80",
  uncommon: "bg-green-600/80 dark:bg-green-700/80 text-white border-green-700/80 dark:border-green-800/80",
  rare: "bg-blue-600/80 dark:bg-blue-700/80 text-white border-blue-700/80 dark:border-blue-800/80",
  epic: "bg-purple-600/80 dark:bg-purple-700/80 text-white border-purple-700/80 dark:border-purple-800/80",
  legendary: "bg-orange-600/80 dark:bg-orange-700/80 text-white border-orange-700/80 dark:border-orange-800/80",
  exotic: "bg-cyan-600/80 dark:bg-cyan-700/80 text-white border-cyan-700/80 dark:border-cyan-800/80",
  mythic: "bg-pink-600/80 dark:bg-pink-700/80 text-white border-pink-700/80 dark:border-pink-800/80", // Legacy rarity
};

const rarityCardColors = {
  common: "border-2 border-gray-400/60 dark:border-gray-600/60 bg-gray-100/40 dark:bg-gray-800/40",
  uncommon: "border-2 border-green-400/60 dark:border-green-600/60 bg-green-50/40 dark:bg-green-900/40",
  rare: "border-2 border-blue-400/60 dark:border-blue-600/60 bg-blue-50/40 dark:bg-blue-900/40",
  epic: "border-2 border-purple-400/60 dark:border-purple-600/60 bg-purple-50/40 dark:bg-purple-900/40",
  legendary: "border-2 border-orange-400/60 dark:border-orange-600/60 bg-orange-50/40 dark:bg-orange-900/40",
  exotic: "border-2 border-cyan-400/60 dark:border-cyan-600/60 bg-cyan-50/40 dark:bg-cyan-900/40",
  mythic: "border-2 border-pink-400/60 dark:border-pink-600/60 bg-pink-50/40 dark:bg-pink-900/40", // Legacy rarity
};

export default function EcoDex() {
  const { user } = useFirebaseAuth();
  const { toast } = useToast();
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [plantToDelete, setPlantToDelete] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const { data: userPlants = [], isLoading } = useQuery<UserPlant[]>({
    queryKey: ['/api/user/plants', user?.uid],
    queryFn: async () => {
      if (!user?.uid) return [];
      console.log('Fetching plants for user:', user.uid);
      const plants = await getUserPlants(user.uid);
      console.log('Fetched plants:', plants);
      return plants;
    },
    enabled: !!user?.uid
  });

  const handleDeleteClick = (reportId: string) => {
    setPlantToDelete(reportId);
    setDeleteDialogOpen(true);
  };

  const handleDelete = async () => {
    if (!user || !plantToDelete || isDeleting) return;
    
    setIsDeleting(true);
    try {
      console.log('Deleting plant with reportId:', plantToDelete, 'for user:', user.uid);
      await deleteReport(plantToDelete, user.uid);
      console.log('Plant deleted successfully');
      
      // Invalidate all relevant queries
      queryClient.invalidateQueries({ queryKey: ['/api/reports'] });
      queryClient.invalidateQueries({ queryKey: ['/api/user/reports', user.uid] });
      queryClient.invalidateQueries({ queryKey: ['/api/user/plants', user.uid] });
      queryClient.invalidateQueries({ queryKey: ['/api/user/profile', user.uid] });
      
      toast({
        title: "Success",
        description: "Plant deleted successfully"
      });
      
      setDeleteDialogOpen(false);
      setPlantToDelete(null);
    } catch (error: any) {
      console.error("Error deleting plant:", error);
      console.error("Error message:", error?.message);
      console.error("Error code:", error?.code);
      console.error("Error stack:", error?.stack);
      toast({
        title: "Error",
        description: error?.message || error?.code || "Failed to delete plant",
        variant: "destructive"
      });
    } finally {
      setIsDeleting(false);
    }
  };

  const allPlants = [
    ...userPlants.map((plant: UserPlant) => ({
      id: plant.id,
      reportId: plant.reportId,
      imageUrl: plant.imageUrl,
      name: plant.speciesName,
      scientificName: plant.scientificName,
      rarity: plant.rarity,
      points: plant.pointsAwarded,
      isUserPlant: true
    })),
    ...mockPlants.map(plant => ({ ...plant, reportId: plant.id, isUserPlant: false }))
  ];

  return (
    <>
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent data-testid="dialog-delete-confirm">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Plant</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this plant from your collection? This action cannot be undone and you will lose the points earned.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-testid="button-cancel-delete">Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={isDeleting}
              className="bg-red-600 hover:bg-red-700"
              data-testid="button-confirm-delete"
            >
              {isDeleting ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <div className="p-6 max-w-6xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl font-bold mb-2" data-testid="text-page-title">EcoDex</h1>
          <p className="text-muted-foreground" data-testid="text-page-subtitle">
            Your personal plant collection {user && `(${userPlants.length} discovered)`}
          </p>
        </div>

        {isLoading ? (
          <div className="text-center py-12">
            <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-muted-foreground">Loading your plant collection...</p>
          </div>
        ) : allPlants.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground">No plants discovered yet. Start reporting to build your collection!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {allPlants.map((plant) => (
            <Card
              key={plant.id}
              className={`overflow-hidden hover-elevate rounded-2xl ${rarityCardColors[plant.rarity]}`}
              data-testid={`plant-card-${plant.id}`}
            >
              <div className="relative">
                <img
                  src={plant.imageUrl}
                  alt={plant.name}
                  className="w-full aspect-square object-cover"
                  data-testid="plant-image"
                />
                {plant.isUserPlant && plant.reportId && (
                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={() => handleDeleteClick(plant.reportId)}
                    className="absolute top-2 right-2 text-muted-foreground hover:text-red-600 hover:bg-background/80"
                    data-testid={`button-delete-plant-${plant.id}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                )}
              </div>
              <CardContent className="p-4 space-y-2 text-center">
                <div className="flex items-center justify-center mb-2">
                  <Badge
                    className={`${rarityColors[plant.rarity]} text-sm font-bold px-4 py-1`}
                    data-testid="badge-rarity"
                  >
                    {plant.rarity.toUpperCase()}
                  </Badge>
                </div>
                <h3 className="font-semibold text-lg" data-testid="text-plant-name">{plant.name}</h3>
                <p className="text-sm italic text-muted-foreground" data-testid="text-scientific-name">
                  {plant.scientificName}
                </p>
                <div className="flex items-center justify-center gap-2 pt-2">
                  <span className="text-xs text-muted-foreground">Points Earned:</span>
                  <span className="font-semibold text-emerald-600 dark:text-emerald-400" data-testid="text-points">
                    +{plant.points} pts
                  </span>
                </div>
              </CardContent>
            </Card>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
