"use client";

import UserType from "@/types/User";
import RequestType from "@/types/Request";

import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

import {
  UserPlus,
  MessageCircle,
  Users,
  Calendar,
  CircleDot,
  UserCheck,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { api } from "@/convex/_generated/api";
import { fetchMutation } from "convex/nextjs";
import { useQuery } from "convex/react";

import { RespondButton } from "@/components/respond-button";

interface ProfileProps {
  me: UserType | undefined | null;
  user: UserType | undefined | null;
  className?: string;
}

const Profile: React.FC<ProfileProps> = ({ me, user, className }) => {
  if (!user) {
    return (
      <section className="hidden lg:flex min-h-screen w-1/2 flex-col items-center border-l">
        <p className="flex items-center justify-center text-center w-full h-full">
          Select a user to view profile
        </p>
      </section>
    );
  }

  if (!me) {
    return (
      <section className="hidden lg:flex min-h-screen w-1/2 flex-col items-center border-l">
        <p className="flex items-center justify-center text-center w-full h-full">
          Please sign-in first
        </p>
      </section>
    );
  }

  const memberSince = new Date(user.createdAt).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const requests: RequestType[] =
    useQuery(api.requests.getRequests, {
      toId: user.userId,
      fromId: me.userId,
    }) || [];

  const incomingRequests: RequestType[] =
    useQuery(api.requests.getRequests, {
      toId: me.userId,
      fromId: user.userId,
    }) || [];

  const friendship = useQuery(api.friends.areFriends, {
    userId1: me.userId,
    userId2: user.userId,
  });

  const friends =
    useQuery(api.friends.getUserFriends, { userId: user.userId }) || [];

  const sendRequest = async () => {
    try {
      const newRequest = {
        toId: user.userId,
        fromId: me.userId,
        fromName: me.name,
        toName: user.name,
        fromProfileImage: me.profileImage || "",
        toProfileImage: user.profileImage || "",
        requestId: crypto.randomUUID(),
      };
      await fetchMutation(api.requests.sendRequest, newRequest);
      return newRequest;
    } catch (error: unknown) {
      console.error(error);
      throw error;
    }
  };

  const cancelRequest = async () => {
    try {
      if (!requests || requests.length === 0) return;
      await fetchMutation(api.requests.cancelRequest, {
        requestId: requests[0]._id,
      });
    } catch (error: unknown) {
      console.error(error);
      throw error;
    }
  };

  const removeFriend = async (friendshipId: string | undefined) => {
    if (!friendshipId) return;
    try {
      await fetchMutation(api.friends.removeFriend, { friendshipId });
    } catch (error: unknown) {
      console.error(error);
      throw error;
    }
  };

  

  return (
    <section
      className={cn(
        "border-border bg-background h-screen pt-2 overflow-hidden",
        className,
      )}
    >
      <Card className="border-0 shadow-none bg-card h-full flex flex-col">
        <div className="overflow-auto flex-1 p-4 space-y-4">
          <CardHeader className="items-center space-y-4 pt-4">
            <div className="m-auto">
              <Avatar className="w-36 h-36 ring-4 ring-muted transition-all">
                <AvatarImage src={user.profileImage} />
                <AvatarFallback className="text-4xl bg-muted">
                  {user.name?.[0] ?? "U"}
                </AvatarFallback>
              </Avatar>
              <span className="bottom-2 right-2 w-5 h-5 rounded-full border-2 border-background bg-emerald-500" />
            </div>

            <div className="text-center space-y-1">
              <h2 className="text-xl font-semibold tracking-tight">
                {user.name ?? "Unnamed User"}
              </h2>
              <p className="text-sm text-muted-foreground">{user.email}</p>
            </div>

            <div className="flex gap-3 w-full px-6">
              {incomingRequests.length > 0 &&
              incomingRequests[0].status === "pending" ? (
                <RespondButton
                  request={incomingRequests[0]}
                  onRespond={() => {}}
                />
              ) : friendship?.isFriend ? (
                <Button
                  className="flex-1 gap-2"
                  variant="default"
                  onClick={() => removeFriend(friendship.friendshipId)}
                >
             
                  <UserCheck className="w-4 h-4" />
                  Friends
                </Button>
              ) : requests.length > 0 && requests[0].status === "pending" ? (
                <Button
                  className="flex-1 gap-2"
                  variant="outline"
                  onClick={cancelRequest}
                >
                  <CircleDot className="w-4 h-4" />
                  Pending
                </Button>
              ) : (
                <Button
                  className="flex-1 gap-2"
                  variant="default"
                  onClick={sendRequest}
                >
                  <UserPlus className="w-4 h-4" />
                  Add Friend
                </Button>
              )}

              <Button variant="outline" className="flex-1 gap-2">
                <MessageCircle className="w-4 h-4" />
                Message
              </Button>
            </div>
          </CardHeader>

          <Separator />

          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <Card className="p-3 bg-muted/40 border gap-2">
                <p className="text-lg text-center font-semibold mt-1">
                  {friends.length}
                </p>
                <div className="flex items-center justify-center gap-2 text-sm">
                  <Users className="w-4 h-4 text-muted-foreground" />
                  <span className="text-muted-foreground">Friends</span>
                </div>
              </Card>

              <Card className="p-3 bg-muted/40 border gap-2">
                <p className="text-lg text-center font-semibold mt-1">
                  {memberSince}
                </p>
                <div className="flex items-center justify-center gap-2 text-sm">
                  <Calendar className="w-4 h-4 text-muted-foreground" />
                  <span className="text-muted-foreground">Member Since</span>
                </div>
              </Card>
            </div>

            <div className="space-y-2">
              <h3 className="text-sm font-medium">Highlights</h3>
              <div className="flex flex-wrap gap-2">
                <Badge variant="secondary">New User</Badge>
                <Badge variant="outline">Chat Member</Badge>
                <Badge variant="secondary">Placeholder</Badge>
              </div>
            </div>

            <div className="pt-2">
              <p className="text-xs text-muted-foreground">User ID</p>
              <p className="text-xs truncate">{user.userId}</p>
            </div>
            <div className="pt-2">
              <h3 className="text-sm font-medium mb-2">Friends List</h3>
              {friends.length === 0 ? (
                <p className="text-sm text-muted-foreground">No friends yet</p>
              ) : (
                <div className="max-h-64 overflow-auto space-y-2">
                  {friends.map((friend) => (
                    <div
                      key={friend.userId}
                      className="flex items-center gap-2 p-2 bg-muted/20 rounded"
                    >
                      <Avatar className="w-8 h-8">
                        <AvatarImage src={friend.friendProfileImage} />
                      </Avatar>
                      <span className="text-sm">{friend.friendName}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </CardContent>
        </div>
      </Card>
    </section>
  );
};

export default Profile;
