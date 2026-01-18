"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { UserCheck, UserX, Clock } from "lucide-react";
import UserType from "@/types/User";
import RequestType from "@/types/Request";
import { api } from "@/convex/_generated/api";
import { fetchMutation } from "convex/nextjs";
import { useQuery } from "convex/react";

interface RequestsProps {
  className: string;
  me: UserType | undefined | null;
}

const statusStyle = (status: RequestType["status"]) => {
  switch (status) {
    case "accepted":
      return "bg-emerald-500/10 text-emerald-600 border-emerald-500/20";
    case "rejected":
      return "bg-rose-500/10 text-rose-600 border-rose-500/20";
    default:
      return "bg-amber-500/10 text-amber-600 border-amber-500/20";
  }
};

const Requests: React.FC<RequestsProps> = ({ className, me }) => {
  if (!me) {
    return (
      <section className="hidden lg:block min-h-screen w-1/2 flex-col items-center border-l">
        <p className="flex items-center justify-center text-center w-full h-full">
          Please sign-in first
        </p>
      </section>
    );
  }

  const incomingRequests =
    useQuery(api.requests.getRequests, {
      toId: me.userId,
    }) ?? [];

  const respondToRequest = async (
    request: RequestType,
    status: "accepted" | "rejected",
  ) => {
    try {
      await fetchMutation(api.requests.respondToRequest, {
        requestId: request._id,
        userId: request.toId,
        friendId: request.fromId,
        userName: request.toName,
        friendName: request.fromName,
        status,
        userProfileImage: request.toProfileImage,
        friendProfileImage: request.fromProfileImage,
        friendshipId: status === "accepted" ? crypto.randomUUID() : undefined,
      });

      console.log(`Request ${status}`);
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Unknown error";
      console.error(`[requests/respondToRequest error]: ${message}`);
    }
  };

  return (
    <section
      className={cn("border-border bg-background h-screen pt-8", className)}
    >
      <Card className="border-0 shadow-none bg-card">
        <CardContent className="space-y-6 pt-4">
          {incomingRequests.length > 0 && (
            <>
              <h2 className="text-lg font-semibold">Incoming Requests</h2>
              {incomingRequests.map((request) => (
                <Card
                  key={request._id}
                  className="p-4 bg-muted/30 border rounded-2xl"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <Avatar>
                        <AvatarImage src={request.fromProfileImage} />
                        <AvatarFallback>{request.fromName?.[0]}</AvatarFallback>
                      </Avatar>

                      <div>
                        <p className="font-medium">{request.fromName}</p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(request.createdAt).toLocaleDateString(
                            "en-US",
                            {
                              year: "numeric",
                              month: "long",
                              day: "numeric",
                            },
                          )}
                        </p>
                      </div>
                    </div>

                    <Badge
                      className={cn("capitalize", statusStyle(request.status))}
                    >
                      {request.status === "pending" && (
                        <Clock className="w-3 h-3 mr-1" />
                      )}
                      {request.status === "accepted" && (
                        <UserCheck className="w-3 h-3 mr-1" />
                      )}
                      {request.status === "rejected" && (
                        <UserX className="w-3 h-3 mr-1" />
                      )}
                      {request.status}
                    </Badge>
                  </div>

                  {request.status === "pending" && (
                    <div className="flex gap-2 mt-3">
                      <Button
                        className="flex-1 gap-2"
                        onClick={() => respondToRequest(request, "accepted")}
                      >
                        <UserCheck className="w-4 h-4" />
                        Accept
                      </Button>

                      <Button
                        variant="destructive"
                        className="flex-1 gap-2"
                        onClick={() => respondToRequest(request, "rejected")}
                      >
                        <UserX className="w-4 h-4" />
                        Reject
                      </Button>
                    </div>
                  )}
                </Card>
              ))}
            </>
          )}
        </CardContent>
      </Card>
    </section>
  );
};

export default Requests;
