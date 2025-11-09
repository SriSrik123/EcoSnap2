import { Heart, MessageCircle, MapPin, Shield, Trash2, Send } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Input } from "@/components/ui/input";
import { useState, useEffect } from "react";
import { toggleLike, hasUserLiked, getLikeCount, deleteReport, addComment, getComments } from "@/lib/firebase";
import { useFirebaseAuth } from "@/hooks/useFirebaseAuth";
import { useToast } from "@/hooks/use-toast";
import { queryClient } from "@/lib/queryClient";
import { formatDistanceToNow } from "date-fns";

interface PostCardProps {
  id: string;
  classification: "pollution" | "plant";
  imageUrl: string;
  username: string;
  userId?: string;
  userAvatar?: string;
  timestamp: string;
  title: string;
  description: string;
  location: string;
  severity?: number;
  rarity?: "common" | "uncommon" | "rare" | "epic" | "legendary" | "exotic" | "mythic";
  trustScore: number;
  likes: number;
  comments: number;
  speciesName?: string;
  scientificName?: string;
  family?: string;
  nativeRegion?: string;
  habitat?: string;
  pollutionType?: string;
  isLiked?: boolean;
}

const rarityColors = {
  common: "bg-gray-500/80 dark:bg-gray-600/80 text-white border-gray-600/80 dark:border-gray-700/80",
  uncommon: "bg-green-600/80 dark:bg-green-700/80 text-white border-green-700/80 dark:border-green-800/80",
  rare: "bg-blue-600/80 dark:bg-blue-700/80 text-white border-blue-700/80 dark:border-blue-800/80",
  epic: "bg-purple-600/80 dark:bg-purple-700/80 text-white border-purple-700/80 dark:border-purple-800/80",
  legendary: "bg-orange-600/80 dark:bg-orange-700/80 text-white border-orange-700/80 dark:border-orange-800/80",
  exotic: "bg-cyan-600/80 dark:bg-cyan-700/80 text-white border-cyan-700/80 dark:border-cyan-800/80",
  mythic: "bg-pink-600/80 dark:bg-pink-700/80 text-white border-pink-700/80 dark:border-pink-800/80", // Legacy rarity
};

export function PostCard({
  id,
  classification,
  imageUrl,
  username,
  userId,
  userAvatar,
  timestamp,
  title,
  description,
  location,
  severity,
  rarity,
  trustScore,
  likes: initialLikes,
  comments,
  speciesName,
  scientificName,
  family,
  nativeRegion,
  habitat,
  pollutionType,
  isLiked: initialIsLiked = false,
}: PostCardProps) {
  const { user } = useFirebaseAuth();
  const { toast } = useToast();
  const [isLiked, setIsLiked] = useState(initialIsLiked);
  const [likes, setLikes] = useState(initialLikes);
  const [isLoadingLike, setIsLoadingLike] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const [commentsData, setCommentsData] = useState<any[]>([]);
  const [commentCount, setCommentCount] = useState(comments);
  const [commentText, setCommentText] = useState("");
  const [isLoadingComments, setIsLoadingComments] = useState(false);
  const [isAddingComment, setIsAddingComment] = useState(false);

  // Load like status from Firebase
  useEffect(() => {
    if (user) {
      hasUserLiked(user.uid, id).then(liked => {
        setIsLiked(liked);
      });
      getLikeCount(id).then(count => {
        setLikes(count);
      });
    }
  }, [user, id]);

  // Load comments when showComments is toggled
  useEffect(() => {
    if (showComments) {
      loadComments();
    }
  }, [showComments, id]);

  const loadComments = async () => {
    setIsLoadingComments(true);
    try {
      const comments = await getComments(id);
      setCommentsData(comments);
      setCommentCount(comments.length);
    } catch (error) {
      console.error("Error loading comments:", error);
      toast({
        title: "Error",
        description: "Failed to load comments",
        variant: "destructive",
      });
    } finally {
      setIsLoadingComments(false);
    }
  };

  const handleAddComment = async () => {
    if (!user || !commentText.trim()) return;

    setIsAddingComment(true);
    try {
      let profile: any = null;
      try {
        profile = await queryClient.fetchQuery({
          queryKey: ['/api/user-profile', user.uid],
          staleTime: 5 * 60 * 1000,
        });
      } catch (profileError) {
        console.warn("Failed to fetch profile, using fallback data:", profileError);
      }

      await addComment(
        user.uid,
        id,
        commentText.trim(),
        profile?.username || username || user.displayName || "Anonymous",
        profile?.photoURL || userAvatar || user.photoURL
      );

      setCommentText("");
      await loadComments();

      toast({
        title: "Success",
        description: "Comment added",
      });
    } catch (error) {
      console.error("Error adding comment:", error);
      toast({
        title: "Error",
        description: "Failed to add comment",
        variant: "destructive",
      });
    } finally {
      setIsAddingComment(false);
    }
  };

  const isPollution = classification === "pollution";
  
  const getRarityCardClass = () => {
    if (isPollution) {
      return "border-2 border-gray-400/60 dark:border-gray-600/60 bg-gray-100/40 dark:bg-gray-800/40";
    }
    
    if (!rarity) {
      return "border-2 border-emerald-400/60 dark:border-emerald-600/60 bg-emerald-50/40 dark:bg-emerald-900/40";
    }
    
    const rarityCardClasses = {
      common: "border-2 border-gray-400/60 dark:border-gray-600/60 bg-gray-100/40 dark:bg-gray-800/40",
      uncommon: "border-2 border-green-400/60 dark:border-green-600/60 bg-green-50/40 dark:bg-green-900/40",
      rare: "border-2 border-blue-400/60 dark:border-blue-600/60 bg-blue-50/40 dark:bg-blue-900/40",
      epic: "border-2 border-purple-400/60 dark:border-purple-600/60 bg-purple-50/40 dark:bg-purple-900/40",
      legendary: "border-2 border-orange-400/60 dark:border-orange-600/60 bg-orange-50/40 dark:bg-orange-900/40",
      exotic: "border-2 border-cyan-400/60 dark:border-cyan-600/60 bg-cyan-50/40 dark:bg-cyan-900/40",
      mythic: "border-2 border-pink-400/60 dark:border-pink-600/60 bg-pink-50/40 dark:bg-pink-900/40", // Legacy rarity
    };
    
    return rarityCardClasses[rarity];
  };
  
  const cardClass = getRarityCardClass();

  const handleLike = async () => {
    if (!user || isLoadingLike) return;
    
    setIsLoadingLike(true);
    // Capture previous state for rollback
    const previousIsLiked = isLiked;
    const previousLikes = likes;
    
    try {
      // Optimistic update
      const newIsLiked = !isLiked;
      setIsLiked(newIsLiked);
      setLikes(newIsLiked ? likes + 1 : likes - 1);
      
      // Update Firebase
      await toggleLike(user.uid, id);
    } catch (error) {
      console.error("Error toggling like:", error);
      // Revert to previous state on error
      setIsLiked(previousIsLiked);
      setLikes(previousLikes);
    } finally {
      setIsLoadingLike(false);
    }
  };

  const handleDelete = async () => {
    if (!user || isDeleting) return;
    
    setIsDeleting(true);
    try {
      await deleteReport(id, user.uid);
      
      // Invalidate all relevant queries
      queryClient.invalidateQueries({ queryKey: ['/api/reports'] });
      queryClient.invalidateQueries({ queryKey: ['/api/user/reports', user.uid] });
      queryClient.invalidateQueries({ queryKey: ['/api/user/plants', user.uid] });
      queryClient.invalidateQueries({ queryKey: ['/api/user/profile', user.uid] });
      
      toast({
        title: "Success",
        description: "Post deleted successfully"
      });
      
      setShowDeleteDialog(false);
    } catch (error: any) {
      console.error("Error deleting post:", error);
      toast({
        title: "Error",
        description: error.message || "Failed to delete post",
        variant: "destructive"
      });
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <>
      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent data-testid="dialog-delete-confirm">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Post</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this post? This action cannot be undone and you will lose the points earned.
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
      
      <Card className={`rounded-2xl overflow-hidden ${cardClass}`} data-testid={`post-card-${classification}`}>
      <div className="relative">
        <img
          src={imageUrl}
          alt={title}
          className="w-full aspect-video object-cover"
          data-testid="post-image"
        />
        <div className="absolute top-4 right-4 flex gap-2">
          {pollutionType && (
            <Badge className="bg-slate-700 dark:bg-slate-600 text-white text-xs font-semibold" data-testid="badge-pollution-type">
              {pollutionType}
            </Badge>
          )}
          <Badge className="bg-black/60 backdrop-blur-md text-white text-xs" data-testid="badge-trust-score">
            <Shield className="w-3 h-3 mr-1" />
            {Math.round(trustScore * 100)}%
          </Badge>
        </div>
      </div>

      <CardHeader className="space-y-4 px-6 pt-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Avatar className="w-10 h-10" data-testid="user-avatar">
              <AvatarImage src={userAvatar} />
              <AvatarFallback>{username[0].toUpperCase()}</AvatarFallback>
            </Avatar>
            <div>
              <p className="font-semibold text-sm" data-testid="text-username">{username}</p>
              <p className="text-xs text-muted-foreground" data-testid="text-timestamp">{timestamp}</p>
            </div>
          </div>
          {user && userId && user.uid === userId && (
            <Button
              size="icon"
              variant="ghost"
              onClick={() => setShowDeleteDialog(true)}
              className="text-muted-foreground hover:text-red-600"
              data-testid="button-delete-post"
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          )}
        </div>

        <div className="flex items-center justify-between">
          <div className="flex-1">
            <h3 className="font-semibold text-lg" data-testid="text-title">{title}</h3>
            {scientificName && (
              <p className="text-sm italic text-muted-foreground" data-testid="text-species">{scientificName}</p>
            )}
          </div>
          {rarity && (
            <Badge className={`${rarityColors[rarity]} text-sm font-bold px-4 py-1 ml-3`} data-testid="badge-rarity">
              {rarity.toUpperCase()}
            </Badge>
          )}
        </div>
      </CardHeader>

      <CardContent className="px-6 pt-2 space-y-3">
        <p className="text-sm" data-testid="text-description">{description}</p>
        
        {/* Botanical Information for Plants */}
        {classification === "plant" && (family || nativeRegion || habitat || scientificName) && (
          <div className="rounded-lg bg-green-50/50 dark:bg-green-950/30 p-3 space-y-2 border border-green-200/50 dark:border-green-800/50">
            <div className="text-xs font-semibold text-green-700 dark:text-green-400 mb-2">Botanical Information</div>
            {scientificName && (
              <div className="flex gap-2 text-xs">
                <span className="text-muted-foreground min-w-[90px]">Scientific Name:</span>
                <span className="italic font-medium" data-testid="text-scientific-name">{scientificName}</span>
              </div>
            )}
            {family && (
              <div className="flex gap-2 text-xs">
                <span className="text-muted-foreground min-w-[90px]">Family:</span>
                <span data-testid="text-family">{family}</span>
              </div>
            )}
            {nativeRegion && (
              <div className="flex gap-2 text-xs">
                <span className="text-muted-foreground min-w-[90px]">Native Region:</span>
                <span data-testid="text-native-region">{nativeRegion}</span>
              </div>
            )}
            {habitat && (
              <div className="flex gap-2 text-xs">
                <span className="text-muted-foreground min-w-[90px]">Habitat:</span>
                <span data-testid="text-habitat">{habitat}</span>
              </div>
            )}
          </div>
        )}
        
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <MapPin className="w-4 h-4" />
          <span data-testid="text-location">{location}</span>
        </div>

        {severity !== undefined && (
          <div className="space-y-1">
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>Severity</span>
              <span data-testid="text-severity">{severity}/100</span>
            </div>
            <div className="h-2 rounded-full bg-muted">
              <div
                className="h-full rounded-full transition-all bg-muted-foreground"
                style={{ width: `${severity}%` }}
              />
            </div>
          </div>
        )}
      </CardContent>

      <CardFooter className="px-6 py-4 border-t flex flex-col gap-4">
        <div className="flex gap-4">
          <Button
            variant="ghost"
            size="sm"
            className="gap-2 hover-elevate"
            onClick={handleLike}
            data-testid="button-like"
          >
            <Heart className={`w-4 h-4 ${isLiked ? 'fill-red-500 text-red-500' : ''}`} />
            <span data-testid="text-likes">{likes}</span>
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="gap-2 hover-elevate"
            onClick={() => setShowComments(!showComments)}
            data-testid="button-comment"
          >
            <MessageCircle className="w-4 h-4" />
            <span data-testid="text-comments">{commentCount}</span>
          </Button>
        </div>

        {showComments && (
          <div className="space-y-4 pt-2">
            {user && (
              <div className="flex gap-2">
                <Avatar className="w-8 h-8">
                  <AvatarImage src={user.photoURL || undefined} />
                  <AvatarFallback>{user.displayName?.[0]?.toUpperCase() || "U"}</AvatarFallback>
                </Avatar>
                <div className="flex-1 flex gap-2">
                  <Input
                    placeholder="Add a comment..."
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    onKeyPress={(e) => e.key === "Enter" && !isAddingComment && handleAddComment()}
                    disabled={isAddingComment}
                    data-testid="input-comment"
                    className="flex-1"
                  />
                  <Button
                    size="icon"
                    onClick={handleAddComment}
                    disabled={!commentText.trim() || isAddingComment}
                    data-testid="button-send-comment"
                  >
                    <Send className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            )}

            {isLoadingComments ? (
              <div className="text-center text-sm text-muted-foreground py-4">
                Loading comments...
              </div>
            ) : commentsData.length > 0 ? (
              <div className="space-y-3">
                {commentsData.map((comment: any) => (
                  <div key={comment.id} className="flex gap-3">
                    <Avatar className="w-8 h-8">
                      <AvatarImage src={comment.userAvatar} />
                      <AvatarFallback>{comment.username?.[0]?.toUpperCase() || "U"}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <p className="text-sm">
                        <span className="font-semibold">{comment.username}</span> {comment.text}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {comment.createdAt?.toDate ? formatDistanceToNow(comment.createdAt.toDate(), { addSuffix: true }) : "just now"}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center text-sm text-muted-foreground py-4">
                No comments yet. Be the first to comment!
              </div>
            )}
          </div>
        )}
      </CardFooter>
    </Card>
    </>
  );
}
