import { Trophy, Medal, Award, Loader2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useQuery } from "@tanstack/react-query";
import { getLeaderboard, getFriendsLeaderboard } from "@/lib/firebase";
import { useFirebaseAuth } from "@/hooks/useFirebaseAuth";

interface LeaderboardUser {
  rank: number;
  id: string;
  username: string;
  displayName?: string;
  photoURL?: string;
  totalPoints: number;
}

export default function Leaderboard() {
  const { user } = useFirebaseAuth();
  
  const { data: leaders, isLoading } = useQuery({
    queryKey: ["/leaderboard"],
    queryFn: () => getLeaderboard(10)
  });

  const { data: friendsLeaders, isLoading: loadingFriends } = useQuery({
    queryKey: ["/leaderboard/friends", user?.uid],
    queryFn: () => user ? getFriendsLeaderboard(user.uid) : [],
    enabled: !!user
  });
  if (isLoading) {
    return (
      <div className="p-6 max-w-4xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl font-bold mb-2 flex items-center gap-2" data-testid="text-page-title">
            <Trophy className="w-8 h-8 text-primary" />
            Leaderboard
          </h1>
          <p className="text-muted-foreground" data-testid="text-page-subtitle">
            Top environmental champions
          </p>
        </div>
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </div>
    );
  }

  const topLeaders = leaders || [];
  const hasEnoughLeaders = topLeaders.length >= 3;

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-2 flex items-center gap-2" data-testid="text-page-title">
          <Trophy className="w-8 h-8 text-primary" />
          Leaderboard
        </h1>
        <p className="text-muted-foreground" data-testid="text-page-subtitle">
          Top environmental champions
        </p>
      </div>

      <Tabs defaultValue="global" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="global" data-testid="tab-global">Global</TabsTrigger>
          <TabsTrigger value="regional" data-testid="tab-regional">Regional</TabsTrigger>
          <TabsTrigger value="friends" data-testid="tab-friends">Friends</TabsTrigger>
        </TabsList>

        <TabsContent value="global" className="space-y-4 mt-6">
          {topLeaders.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground">No users on the leaderboard yet</p>
              <p className="text-sm text-muted-foreground mt-2">Be the first to earn points!</p>
            </div>
          ) : (
            <>
              {/* Top 3 Podium */}
              {hasEnoughLeaders && (
                <div className="grid grid-cols-3 gap-4 mb-8">
                  {/* 2nd Place */}
                  <div className="pt-12">
                    <Card className="text-center p-4 bg-slate-100 dark:bg-slate-900" data-testid="podium-rank-2">
                      <div className="mb-3">
                        <Medal className="w-8 h-8 mx-auto text-slate-400" />
                      </div>
                      <Avatar className="w-16 h-16 mx-auto mb-2">
                        {topLeaders[1]?.photoURL && <AvatarImage src={topLeaders[1].photoURL} />}
                        <AvatarFallback>{topLeaders[1]?.username?.[0]?.toUpperCase() || 'U'}</AvatarFallback>
                      </Avatar>
                      <p className="font-semibold text-sm">{topLeaders[1]?.username}</p>
                      <p className="text-2xl font-bold text-primary">{topLeaders[1]?.totalPoints}</p>
                      <p className="text-xs text-muted-foreground">pts</p>
                    </Card>
                  </div>

                  {/* 1st Place */}
                  <div>
                    <Card className="text-center p-4 bg-yellow-50 dark:bg-yellow-950 border-2 border-yellow-400" data-testid="podium-rank-1">
                      <div className="mb-3">
                        <Trophy className="w-10 h-10 mx-auto text-yellow-500" />
                      </div>
                      <Avatar className="w-20 h-20 mx-auto mb-2">
                        {topLeaders[0]?.photoURL && <AvatarImage src={topLeaders[0].photoURL} />}
                        <AvatarFallback>{topLeaders[0]?.username?.[0]?.toUpperCase() || 'U'}</AvatarFallback>
                      </Avatar>
                      <p className="font-semibold">{topLeaders[0]?.username}</p>
                      <p className="text-3xl font-bold text-yellow-600 dark:text-yellow-400">{topLeaders[0]?.totalPoints}</p>
                      <p className="text-xs text-muted-foreground">pts</p>
                    </Card>
                  </div>

                  {/* 3rd Place */}
                  <div className="pt-16">
                    <Card className="text-center p-4 bg-orange-50 dark:bg-orange-950" data-testid="podium-rank-3">
                      <div className="mb-3">
                        <Award className="w-8 h-8 mx-auto text-orange-600" />
                      </div>
                      <Avatar className="w-16 h-16 mx-auto mb-2">
                        {topLeaders[2]?.photoURL && <AvatarImage src={topLeaders[2].photoURL} />}
                        <AvatarFallback>{topLeaders[2]?.username?.[0]?.toUpperCase() || 'U'}</AvatarFallback>
                      </Avatar>
                      <p className="font-semibold text-sm">{topLeaders[2]?.username}</p>
                      <p className="text-2xl font-bold text-primary">{topLeaders[2]?.totalPoints}</p>
                      <p className="text-xs text-muted-foreground">pts</p>
                    </Card>
                  </div>
                </div>
              )}

              {/* Rest of leaderboard */}
              <div className="space-y-2">
                {topLeaders.slice(hasEnoughLeaders ? 3 : 0).map((leader) => (
                  <Card key={leader.id} className="hover-elevate" data-testid={`leader-rank-${leader.rank}`}>
                    <CardContent className="flex items-center justify-between p-4">
                      <div className="flex items-center gap-4">
                        <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center font-bold text-sm">
                          {leader.rank}
                        </div>
                        <Avatar>
                          {leader.photoURL && <AvatarImage src={leader.photoURL} />}
                          <AvatarFallback>{leader.username?.[0]?.toUpperCase() || 'U'}</AvatarFallback>
                        </Avatar>
                        <span className="font-semibold" data-testid="text-username">{leader.username}</span>
                      </div>
                      <span className="text-lg font-bold text-primary" data-testid="text-points">
                        {leader.totalPoints} pts
                      </span>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </>
          )}
        </TabsContent>

        <TabsContent value="regional" className="mt-6">
          <p className="text-center text-muted-foreground py-12">Regional leaderboard coming soon</p>
        </TabsContent>

        <TabsContent value="friends" className="space-y-4 mt-6">
          {loadingFriends ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
          ) : (friendsLeaders || []).length === 0 ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground">You haven't added any friends yet</p>
              <p className="text-sm text-muted-foreground mt-2">Visit the Friends page to connect with other users!</p>
            </div>
          ) : (
            <div className="space-y-2">
              {(friendsLeaders || []).map((leader: LeaderboardUser) => (
                <Card key={leader.id} className="hover-elevate" data-testid={`friend-rank-${leader.rank}`}>
                  <CardContent className="flex items-center justify-between p-4">
                    <div className="flex items-center gap-4">
                      <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center font-bold text-sm">
                        {leader.rank}
                      </div>
                      <Avatar>
                        {leader.photoURL && <AvatarImage src={leader.photoURL} />}
                        <AvatarFallback>{leader.username?.[0]?.toUpperCase() || 'U'}</AvatarFallback>
                      </Avatar>
                      <span className="font-semibold" data-testid="text-username">{leader.username}</span>
                    </div>
                    <span className="text-lg font-bold text-primary" data-testid="text-points">
                      {leader.totalPoints} pts
                    </span>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
