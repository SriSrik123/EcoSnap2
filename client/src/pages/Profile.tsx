import { Trophy, Leaf, Shield, Trash2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { useFirebaseAuth } from "@/hooks/useFirebaseAuth";
import { getUserProfile, UserProfile, getUserReports, Report, getUserPlants, UserPlant, deleteReport } from "@/lib/firebase";
import { useQuery } from "@tanstack/react-query";
import { PostCard } from "@/components/PostCard";
import { formatDistanceToNow } from "date-fns";
import { useState } from "react";
import { queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export default function Profile() {
  const { user, isLoading: authLoading } = useFirebaseAuth();
  const { toast } = useToast();
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [plantToDelete, setPlantToDelete] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  
  const { data: profile, isLoading: profileLoading } = useQuery<UserProfile | null>({
    queryKey: ['/api/user/profile', user?.uid],
    queryFn: async () => {
      if (!user?.uid) return null;
      return getUserProfile(user.uid);
    },
    enabled: !!user?.uid
  });

  const { data: userReports = [], isLoading: reportsLoading } = useQuery<Report[]>({
    queryKey: ['/api/user/reports', user?.uid],
    queryFn: () => {
      if (!user?.uid) return [];
      return getUserReports(user.uid);
    },
    enabled: !!user?.uid
  });

  const { data: userPlants = [], isLoading: plantsLoading } = useQuery<UserPlant[]>({
    queryKey: ['/api/user/plants', user?.uid],
    queryFn: () => {
      if (!user?.uid) return [];
      return getUserPlants(user.uid);
    },
    enabled: !!user?.uid
  });

  if (authLoading || profileLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading profile...</p>
        </div>
      </div>
    );
  }

  if (!user || !profile) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <p className="text-muted-foreground">Profile not found</p>
      </div>
    );
  }

  const memberSince = profile.createdAt ? new Date(profile.createdAt.toDate()).toLocaleDateString('en-US', { month: 'short', year: 'numeric' }) : 'Jan 2025';

  const formatTimestamp = (createdAt: any): string => {
    if (!createdAt) return "Just now";
    try {
      const date = createdAt.toDate ? createdAt.toDate() : new Date(createdAt);
      return formatDistanceToNow(date, { addSuffix: true });
    } catch {
      return "Recently";
    }
  };

  const formattedPosts = userReports.map((report: Report) => ({
    id: report.id,
    classification: report.classification,
    imageUrl: report.imageUrl,
    username: report.username,
    userId: report.userId,
    userAvatar: report.userPhotoURL,
    timestamp: formatTimestamp(report.createdAt),
    title: report.title,
    description: report.description,
    location: report.location,
    severity: report.severity,
    pollutionType: report.pollutionType,
    rarity: report.rarity,
    speciesName: report.speciesName,
    trustScore: report.trustScore,
    likes: 0,
    comments: 0
  }));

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
      console.error('Error deleting plant:', error);
      console.error('Error message:', error?.message);
      console.error('Error code:', error?.code);
      console.error('Error stack:', error?.stack);
      toast({
        title: "Error",
        description: error?.message || error?.code || "Failed to delete plant",
        variant: "destructive"
      });
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      {/* Profile Header */}
      <Card className="bg-gradient-to-br from-emerald-500 to-emerald-700 text-white">
        <CardContent className="p-8">
          <div className="flex items-center gap-6">
            <Avatar className="w-24 h-24 border-4 border-white" data-testid="user-avatar">
              {profile.photoURL && <AvatarImage src={profile.photoURL} alt={profile.displayName} />}
              <AvatarFallback className="text-2xl bg-emerald-800">
                {profile.displayName?.[0]?.toUpperCase() || 'U'}
              </AvatarFallback>
            </Avatar>
            <div>
              <h1 className="text-3xl font-bold mb-1" data-testid="text-display-name">{profile.displayName}</h1>
              <p className="text-emerald-100 mb-2" data-testid="text-username">@{profile.username}</p>
              <div className="flex gap-4 text-sm text-emerald-100">
                <span data-testid="text-member-since">Member since {memberSince}</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card data-testid="card-stat-points">
          <CardContent className="p-6 text-center">
            <Trophy className="w-8 h-8 mx-auto mb-2 text-yellow-500" />
            <p className="text-3xl font-bold text-primary" data-testid="text-points">{profile.totalPoints}</p>
            <p className="text-sm text-muted-foreground">Total Points</p>
          </CardContent>
        </Card>

        <Card data-testid="card-stat-reports">
          <CardContent className="p-6 text-center">
            <Leaf className="w-8 h-8 mx-auto mb-2 text-emerald-500" />
            <p className="text-3xl font-bold text-primary" data-testid="text-reports">{userReports.length}</p>
            <p className="text-sm text-muted-foreground">Reports</p>
          </CardContent>
        </Card>

        <Card data-testid="card-stat-verifications">
          <CardContent className="p-6 text-center">
            <Shield className="w-8 h-8 mx-auto mb-2 text-blue-500" />
            <p className="text-3xl font-bold text-primary" data-testid="text-verifications">0</p>
            <p className="text-sm text-muted-foreground">Verifications</p>
          </CardContent>
        </Card>
      </div>

      {/* Badges */}
      <Card>
        <CardContent className="p-6">
          <h2 className="text-xl font-bold mb-4">Badges</h2>
          <div className="flex flex-wrap gap-2">
            <p className="text-muted-foreground text-sm">Start reporting to earn badges!</p>
          </div>
        </CardContent>
      </Card>

      {/* Activity Tabs */}
      <Tabs defaultValue="posts" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="posts" data-testid="tab-posts">Posts</TabsTrigger>
          <TabsTrigger value="plants" data-testid="tab-plants">Plants</TabsTrigger>
          <TabsTrigger value="verifications" data-testid="tab-verifications">Verifications</TabsTrigger>
        </TabsList>

        <TabsContent value="posts" className="mt-6">
          {reportsLoading ? (
            <div className="text-center py-12">
              <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
              <p className="text-muted-foreground">Loading your posts...</p>
            </div>
          ) : formattedPosts.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground">No posts yet. Create your first report!</p>
            </div>
          ) : (
            <div className="space-y-6">
              {formattedPosts.map((post) => (
                <PostCard key={post.id} {...post} />
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="plants" className="mt-6">
          {plantsLoading ? (
            <div className="text-center py-12">
              <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
              <p className="text-muted-foreground">Loading your plant collection...</p>
            </div>
          ) : userPlants.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground">No plants discovered yet. Report plants to build your collection!</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {userPlants.map((plant) => (
                <Card
                  key={plant.id}
                  className={`overflow-hidden hover-elevate rounded-2xl ${rarityCardColors[plant.rarity]}`}
                  data-testid={`plant-card-${plant.id}`}
                >
                  <div className="relative">
                    <img
                      src={plant.imageUrl}
                      alt={plant.speciesName}
                      className="w-full aspect-square object-cover"
                      data-testid="plant-image"
                    />
                    {plant.reportId && (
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
                    <h3 className="font-semibold text-lg" data-testid="text-plant-name">{plant.speciesName}</h3>
                    <p className="text-sm italic text-muted-foreground" data-testid="text-scientific-name">
                      {plant.scientificName}
                    </p>
                    <div className="flex items-center justify-center gap-2 pt-2">
                      <span className="text-xs text-muted-foreground">Points Earned:</span>
                      <span className="font-semibold text-emerald-600 dark:text-emerald-400" data-testid="text-points">
                        +{plant.pointsAwarded} pts
                      </span>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="verifications" className="mt-6">
          <div className="text-center py-12">
            <p className="text-muted-foreground">Verification system coming soon!</p>
          </div>
        </TabsContent>
      </Tabs>

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent data-testid="dialog-delete-plant">
          <AlertDialogHeader>
            <AlertDialogTitle data-testid="text-delete-title">Delete Plant</AlertDialogTitle>
            <AlertDialogDescription data-testid="text-delete-desc">
              Are you sure you want to delete this plant from your collection? This will also remove
              the associated report and deduct the points you earned. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-testid="button-delete-cancel" disabled={isDeleting}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={isDeleting}
              className="bg-red-600 hover:bg-red-700"
              data-testid="button-delete-confirm"
            >
              {isDeleting ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
