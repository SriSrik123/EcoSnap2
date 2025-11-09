import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Shield, Users, Loader2 } from "lucide-react";
import { db } from "@/lib/firebase";
import { doc, setDoc, serverTimestamp } from "firebase/firestore";

const fakeUsers = [
  {
    uid: "fake-user-001",
    email: "alex.rivers@example.com",
    displayName: "Alex Rivers",
    username: "alex_rivers",
    photoURL: "https://i.pravatar.cc/150?img=12",
    totalPoints: 450
  },
  {
    uid: "fake-user-002",
    email: "jordan.kim@example.com",
    displayName: "Jordan Kim",
    username: "jordan_kim",
    photoURL: "https://i.pravatar.cc/150?img=28",
    totalPoints: 825
  },
  {
    uid: "fake-user-003",
    email: "taylor.green@example.com",
    displayName: "Taylor Green",
    username: "taylor_green",
    photoURL: "https://i.pravatar.cc/150?img=33",
    totalPoints: 1250
  },
  {
    uid: "fake-user-004",
    email: "morgan.cruz@example.com",
    displayName: "Morgan Cruz",
    username: "morgan_cruz",
    photoURL: "https://i.pravatar.cc/150?img=47",
    totalPoints: 680
  },
  {
    uid: "fake-user-005",
    email: "casey.wong@example.com",
    displayName: "Casey Wong",
    username: "casey_wong",
    photoURL: "https://i.pravatar.cc/150?img=65",
    totalPoints: 1500
  }
];

export default function AdminUtils() {
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const createFakeUsers = async () => {
    setLoading(true);
    let successCount = 0;
    let errorCount = 0;

    try {
      for (const user of fakeUsers) {
        try {
          await setDoc(doc(db, "users", user.uid), {
            uid: user.uid,
            email: user.email,
            displayName: user.displayName,
            username: user.username,
            photoURL: user.photoURL,
            totalPoints: user.totalPoints,
            createdAt: serverTimestamp()
          });
          successCount++;
          console.log(`✓ Created user: ${user.username} (${user.totalPoints} points)`);
        } catch (error) {
          errorCount++;
          console.error(`✗ Failed to create user ${user.username}:`, error);
        }
      }

      if (errorCount === 0) {
        toast({
          title: "Success!",
          description: `Created ${successCount} fake users successfully`,
        });
      } else {
        toast({
          title: "Partial Success",
          description: `Created ${successCount} users, ${errorCount} failed. Check Firestore security rules.`,
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Error creating fake users:", error);
      toast({
        title: "Error",
        description: "Failed to create fake users. Make sure you've set up Firestore security rules.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-2 flex items-center gap-2" data-testid="text-page-title">
          <Shield className="w-8 h-8 text-primary" />
          Admin Utilities
        </h1>
        <p className="text-muted-foreground" data-testid="text-page-subtitle">
          Development tools and utilities
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="w-5 h-5" />
            Create Fake Users
          </CardTitle>
          <CardDescription>
            Add 5 fake users to the database for testing the leaderboard and friends system
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <p className="text-sm font-semibold">Users to be created:</p>
            <ul className="text-sm text-muted-foreground space-y-1 list-disc list-inside">
              {fakeUsers.map((user) => (
                <li key={user.uid}>
                  {user.username} - {user.displayName} ({user.totalPoints} points)
                </li>
              ))}
            </ul>
          </div>
          
          <div className="bg-muted p-3 rounded-md text-sm">
            <p className="font-semibold mb-1">⚠️ Before clicking:</p>
            <p>Make sure you've set up Firestore security rules to allow writes to the users collection.</p>
          </div>

          <Button
            onClick={createFakeUsers}
            disabled={loading}
            className="w-full"
            data-testid="button-create-fake-users"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Creating Users...
              </>
            ) : (
              <>
                <Users className="w-4 h-4 mr-2" />
                Create Fake Users
              </>
            )}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
