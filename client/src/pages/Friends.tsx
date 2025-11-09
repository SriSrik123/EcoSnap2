import { useState } from "react";
import { Users, UserPlus, UserMinus, Loader2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useQuery, useMutation } from "@tanstack/react-query";
import { getAllUsers, getFriends, addFriend, removeFriend } from "@/lib/firebase";
import { useFirebaseAuth } from "@/hooks/useFirebaseAuth";
import { useToast } from "@/hooks/use-toast";
import { queryClient } from "@/lib/queryClient";

export default function Friends() {
  const { user } = useFirebaseAuth();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("all");

  const { data: allUsers, isLoading: loadingAllUsers } = useQuery({
    queryKey: ["/users/all"],
    queryFn: () => getAllUsers(50)
  });

  const { data: friends, isLoading: loadingFriends } = useQuery({
    queryKey: ["/friends", user?.uid],
    queryFn: () => user ? getFriends(user.uid) : [],
    enabled: !!user
  });

  const addFriendMutation = useMutation({
    mutationFn: async (friendId: string) => {
      if (!user) throw new Error("Not authenticated");
      await addFriend(user.uid, friendId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/friends", user?.uid] });
      queryClient.invalidateQueries({ queryKey: ["/leaderboard/friends", user?.uid] });
      toast({
        title: "Friend added",
        description: "User has been added to your friends list",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to add friend",
        variant: "destructive",
      });
    }
  });

  const removeFriendMutation = useMutation({
    mutationFn: async (friendId: string) => {
      if (!user) throw new Error("Not authenticated");
      await removeFriend(user.uid, friendId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/friends", user?.uid] });
      queryClient.invalidateQueries({ queryKey: ["/leaderboard/friends", user?.uid] });
      toast({
        title: "Friend removed",
        description: "User has been removed from your friends list",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to remove friend",
        variant: "destructive",
      });
    }
  });

  const handleAddFriend = (friendId: string) => {
    addFriendMutation.mutate(friendId);
  };

  const handleRemoveFriend = (friendId: string) => {
    removeFriendMutation.mutate(friendId);
  };

  const friendIds = new Set((friends || []).map((f: any) => f.id));
  const usersToShow = activeTab === "all" 
    ? (allUsers || []).filter((u: any) => u.id !== user?.uid)
    : friends || [];

  if (loadingAllUsers || loadingFriends) {
    return (
      <div className="p-6 max-w-4xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl font-bold mb-2 flex items-center gap-2" data-testid="text-page-title">
            <Users className="w-8 h-8 text-primary" />
            Friends
          </h1>
          <p className="text-muted-foreground" data-testid="text-page-subtitle">
            Connect with other environmental champions
          </p>
        </div>
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-2 flex items-center gap-2" data-testid="text-page-title">
          <Users className="w-8 h-8 text-primary" />
          Friends
        </h1>
        <p className="text-muted-foreground" data-testid="text-page-subtitle">
          Connect with other environmental champions
        </p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="all" data-testid="tab-all-users">All Users</TabsTrigger>
          <TabsTrigger value="friends" data-testid="tab-my-friends">
            My Friends {friends && friends.length > 0 && `(${friends.length})`}
          </TabsTrigger>
        </TabsList>

        <TabsContent value={activeTab} className="space-y-3 mt-6">
          {usersToShow.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground">
                {activeTab === "friends" 
                  ? "You haven't added any friends yet. Browse all users to connect!"
                  : "No users found"}
              </p>
            </div>
          ) : (
            usersToShow.map((u: any) => {
              const isFriendUser = friendIds.has(u.id);
              return (
                <Card key={u.id} className="hover-elevate" data-testid={`user-card-${u.id}`}>
                  <CardContent className="flex items-center justify-between p-4">
                    <div className="flex items-center gap-4">
                      <Avatar className="w-12 h-12">
                        {u.photoURL && <AvatarImage src={u.photoURL} />}
                        <AvatarFallback>{u.username?.[0]?.toUpperCase() || 'U'}</AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-semibold" data-testid="text-username">{u.username}</p>
                        <p className="text-sm text-muted-foreground" data-testid="text-displayname">
                          {u.displayName}
                        </p>
                        <p className="text-sm text-primary font-medium" data-testid="text-points">
                          {u.totalPoints || 0} points
                        </p>
                      </div>
                    </div>
                    
                    {isFriendUser ? (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleRemoveFriend(u.id)}
                        disabled={removeFriendMutation.isPending}
                        data-testid="button-remove-friend"
                      >
                        {removeFriendMutation.isPending ? (
                          <Loader2 className="w-4 h-4 animate-spin mr-2" />
                        ) : (
                          <UserMinus className="w-4 h-4 mr-2" />
                        )}
                        Remove Friend
                      </Button>
                    ) : (
                      <Button
                        variant="default"
                        size="sm"
                        onClick={() => handleAddFriend(u.id)}
                        disabled={addFriendMutation.isPending}
                        data-testid="button-add-friend"
                      >
                        {addFriendMutation.isPending ? (
                          <Loader2 className="w-4 h-4 animate-spin mr-2" />
                        ) : (
                          <UserPlus className="w-4 h-4 mr-2" />
                        )}
                        Add Friend
                      </Button>
                    )}
                  </CardContent>
                </Card>
              );
            })
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
