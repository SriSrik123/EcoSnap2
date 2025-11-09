import { useState, useEffect, useRef } from "react";
import { Leaf, Droplet, Newspaper, RefreshCw, ArrowLeft } from "lucide-react";
import { PostCard } from "@/components/PostCard";
import { AlertsBanner } from "@/components/AlertsBanner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useQuery } from "@tanstack/react-query";
import { getReports, Report } from "@/lib/firebase";
import { formatDistanceToNow } from "date-fns";
import { queryClient } from "@/lib/queryClient";
import urbanPollution from "@assets/generated_images/Urban_plastic_pollution_scene_45f68b4f.png";
import oilSpill from "@assets/generated_images/Beach_oil_spill_pollution_cc41dcd3.png";
import rareOrchid from "@assets/generated_images/Rare_orchid_flower_close-up_5511b356.png";
import wildflower from "@assets/generated_images/Common_wildflower_meadow_scene_05ca3b03.png";
import tropicalFern from "@assets/generated_images/Tropical_fern_plant_close-up_51298f50.png";

interface SustainabilityNews {
  title: string;
  summary: string;
  source?: string;
  relevance: string;
  timestamp: string;
}

function FadeInOnScroll({ children, delay = 0 }: { children: React.ReactNode; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !isVisible) {
            setIsVisible(true);
            observer.disconnect();
          }
        });
      },
      { threshold: 0.1 }
    );

    const currentRef = ref.current;
    if (currentRef) {
      observer.observe(currentRef);
    }

    return () => {
      observer.disconnect();
    };
  }, [isVisible]);

  return (
    <div
      ref={ref}
      className={`transition-all duration-700 ${
        isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
      }`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
}

const mockAlerts = [
  {
    type: "aqi" as const,
    title: "Poor Air Quality Alert",
    description: "AQI in your area is 145. Consider limiting outdoor activities.",
  },
];

const mockPosts = [
  {
    id: "1",
    classification: "plant" as const,
    imageUrl: rareOrchid,
    username: "nature_lover",
    timestamp: "2 hours ago",
    title: "Rare Orchid Discovery",
    description: "Found this beautiful rare orchid in the forest preserve. The intricate purple patterns are stunning!",
    location: "Forest Preserve, CA",
    rarity: "rare" as const,
    trustScore: 0.92,
    likes: 234,
    comments: 45,
    speciesName: "Phalaenopsis amabilis",
  },
  {
    id: "2",
    classification: "pollution" as const,
    imageUrl: urbanPollution,
    username: "eco_warrior",
    timestamp: "5 hours ago",
    title: "Urban Plastic Waste",
    description: "Significant plastic pollution found near the downtown area. Multiple bottles and bags discarded.",
    location: "Downtown District, NY",
    severity: 75,
    pollutionType: "Plastic",
    trustScore: 0.88,
    likes: 156,
    comments: 32,
  },
  {
    id: "3",
    classification: "plant" as const,
    imageUrl: wildflower,
    username: "plant_enthusiast",
    timestamp: "1 day ago",
    title: "Wildflower Meadow",
    description: "Beautiful common wildflowers blooming in the meadow. Perfect for pollinators!",
    location: "Meadow Park, TX",
    rarity: "common" as const,
    trustScore: 0.95,
    likes: 89,
    comments: 12,
    speciesName: "Taraxacum officinale",
  },
  {
    id: "4",
    classification: "pollution" as const,
    imageUrl: oilSpill,
    username: "beach_patrol",
    timestamp: "3 hours ago",
    title: "Beach Oil Contamination",
    description: "Oil residue detected on the beach. Requires immediate cleanup and investigation.",
    location: "Coastal Beach, FL",
    severity: 92,
    pollutionType: "Oil",
    trustScore: 0.78,
    likes: 423,
    comments: 89,
  },
  {
    id: "5",
    classification: "plant" as const,
    imageUrl: tropicalFern,
    username: "botanist_jane",
    timestamp: "6 hours ago",
    title: "Tropical Fern Species",
    description: "Discovered this vibrant fern with unique frond patterns in the rainforest area.",
    location: "Rainforest Trail, HI",
    rarity: "uncommon" as const,
    trustScore: 0.90,
    likes: 178,
    comments: 28,
    speciesName: "Nephrolepis exaltata",
  },
];

const formatTimestamp = (createdAt: any): string => {
  if (!createdAt) return "Just now";
  try {
    const date = createdAt.toDate ? createdAt.toDate() : new Date(createdAt);
    return formatDistanceToNow(date, { addSuffix: true });
  } catch {
    return "Recently";
  }
};

export default function Home() {
  const [filter, setFilter] = useState<null | "plants" | "pollution">(null);

  const { data: firebaseReports = [], isLoading } = useQuery<Report[]>({
    queryKey: ['/api/reports'],
    queryFn: () => getReports()
  });

  const { data: sustainabilityNews = [], isLoading: newsLoading, isRefetching } = useQuery<SustainabilityNews[]>({
    queryKey: ['/api/news/sustainability'],
    refetchInterval: 5 * 60 * 1000,
    staleTime: 4 * 60 * 1000
  });

  const handleRefreshNews = () => {
    queryClient.invalidateQueries({ queryKey: ['/api/news/sustainability'] });
  };

  const allPosts = [
    ...firebaseReports.map((report: Report) => ({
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
    })),
    ...mockPosts
  ];

  const filteredPosts = allPosts.filter((post) => {
    if (filter === null) return true;
    if (filter === "plants") return post.classification === "plant";
    if (filter === "pollution") return post.classification === "pollution";
    return true;
  });

  return (
    <div className="max-w-2xl mx-auto p-6 space-y-6 pb-24">
      <div>
        <h1 className="text-3xl font-bold mb-2" data-testid="text-page-title">For You</h1>
        <p className="text-muted-foreground" data-testid="text-page-subtitle">
          Discover environmental reports and sustainability news
        </p>
      </div>

      {/* Filter Buttons - Always visible at the top */}
      <div className="sticky top-0 bg-background z-10 py-2">
        <div className="flex gap-2">
          <Button
            variant={filter === "plants" ? "default" : "outline"}
            className={`flex-1 gap-2 ${filter === "plants" ? "bg-green-600 hover:bg-green-700 dark:bg-green-600 dark:hover:bg-green-700 border-green-600" : "border-green-600 text-green-600 hover:bg-green-50 dark:hover:bg-green-950"}`}
            onClick={() => setFilter("plants")}
            data-testid="button-filter-plants"
          >
            <Leaf className="w-4 h-4" />
            Plants
          </Button>
          <Button
            variant={filter === "pollution" ? "default" : "outline"}
            className={`flex-1 gap-2 ${filter === "pollution" ? "bg-slate-600 hover:bg-slate-700 dark:bg-slate-600 dark:hover:bg-slate-700 border-slate-600" : "border-slate-600 text-slate-600 hover:bg-slate-50 dark:hover:bg-slate-900"}`}
            onClick={() => setFilter("pollution")}
            data-testid="button-filter-pollution"
          >
            <Droplet className="w-4 h-4" />
            Pollution
          </Button>
        </div>
        
        {/* Back Button - Show when a filter is active */}
        {filter !== null && (
          <Button
            variant="ghost"
            className="gap-2 mt-2"
            onClick={() => setFilter(null)}
            data-testid="button-back-home"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Home
          </Button>
        )}
      </div>

      {/* Sustainability News Section - Only shown when no filter is active */}
      {filter === null && (
        <div className="transition-all duration-500 animate-in slide-in-from-top fade-in">
          <Card className="bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-950/30 dark:to-emerald-950/30 border-green-200 dark:border-green-800" data-testid="card-sustainability-news">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
              <CardTitle className="flex items-center gap-2 text-green-700 dark:text-green-400">
                <Newspaper className="w-5 h-5" />
                <span data-testid="text-news-title">Sustainability News</span>
              </CardTitle>
              <Button
                size="icon"
                variant="ghost"
                onClick={handleRefreshNews}
                disabled={isRefetching}
                className="text-green-700 dark:text-green-400 hover:bg-green-100 dark:hover:bg-green-900/50"
                data-testid="button-refresh-news"
              >
                <RefreshCw className={`w-4 h-4 ${isRefetching ? 'animate-spin' : ''}`} />
              </Button>
            </CardHeader>
            <CardContent className="space-y-4">
              {newsLoading ? (
                <div className="text-center py-6">
                  <div className="w-6 h-6 border-4 border-green-600 border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
                  <p className="text-sm text-muted-foreground">Loading latest news...</p>
                </div>
              ) : sustainabilityNews.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-4">No news available at the moment.</p>
              ) : (
                <div className="space-y-3">
                  {sustainabilityNews.slice(0, 3).map((news, index) => (
                    <div
                      key={index}
                      className="p-3 bg-background/60 dark:bg-background/40 rounded-lg border border-green-100 dark:border-green-800/50 hover-elevate"
                      data-testid={`news-item-${index}`}
                    >
                      <h4 className="font-semibold text-sm mb-1 text-foreground" data-testid="text-news-item-title">
                        {news.title}
                      </h4>
                      <p className="text-xs text-muted-foreground mb-2" data-testid="text-news-item-summary">
                        {news.summary}
                      </p>
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-green-600 dark:text-green-400 font-medium" data-testid="text-news-item-source">
                          {news.source}
                        </span>
                        <span className="text-muted-foreground" data-testid="text-news-item-timestamp">
                          {news.timestamp}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              <p className="text-xs text-center text-muted-foreground mt-4" data-testid="text-news-refresh-info">
                Auto-refreshes every 5 minutes
              </p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Posts Section - Only shown when a filter is active */}
      {filter !== null && (
        <div>
          <AlertsBanner alerts={mockAlerts} />
          
          <div 
            className={`transition-all duration-500 animate-in fade-in ${
              filter === "plants" ? "slide-in-from-left" : "slide-in-from-right"
            }`} 
            key={filter}
          >
            {isLoading ? (
              <div className="text-center py-12">
                <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                <p className="text-muted-foreground">Loading reports...</p>
              </div>
            ) : filteredPosts.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-muted-foreground">No {filter} reports yet. Be the first to create one!</p>
              </div>
            ) : (
              <div className="space-y-6">
                {filteredPosts.map((post, index) => (
                  <FadeInOnScroll key={post.id} delay={index * 100}>
                    <PostCard {...post} />
                  </FadeInOnScroll>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
