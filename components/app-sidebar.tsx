"use client";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
} from "@/components/ui/sidebar";

import { api } from "@/convex/_generated/api";
import { useQuery } from "convex/react";

import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Search, LogOut } from "lucide-react";
import { SignOutButton } from "@clerk/nextjs";
import { Button } from "./ui/button";
import { cn } from "@/lib/utils";
import UserType from "@/types/User";

interface AppSidebarProps {
  setPartnerId: (id: string) => void;
  me: UserType | null | undefined;
}

export const AppSidebar: React.FC<AppSidebarProps> = ({ setPartnerId, me }) => {
  const friends = useQuery(
    api.friends.getUserFriends,
    me?.userId ? { userId: me.userId } : "skip",
  );

  const messages = useQuery(api.messages.getMessages, {});

  const [search, setSearch] = useState("");
  const [selectedUserId, setSelectedUserId] = useState("");

  const filtered = friends?.filter((f) =>
    f.friendName?.toLowerCase().includes(search.toLowerCase()),
  );

  const sortedFriends = filtered?.sort((a, b) => {
    const threadA = [me?.userId, a.friendId].sort().join("_");
    const threadB = [me?.userId, b.friendId].sort().join("_");

    const lastA =
      messages?.filter((m) => m.threadId === threadA).at(-1)?.createdAt ?? 0;

    const lastB =
      messages?.filter((m) => m.threadId === threadB).at(-1)?.createdAt ?? 0;

    return lastB - lastA;
  });

  return (
    <Sidebar className="border-r bg-background">
      <SidebarHeader className="px-7 py-3">
        <h2 className="font-bold text-2xl">Chats</h2>
      </SidebarHeader>

      <SidebarContent className="p-3">
        <SidebarGroup className="gap-4">
          <div className="px-2">
            <div className="relative">
              <Search className="absolute left-3 top-3 h-5 w-5 text-muted-foreground" />
              <Input
                placeholder="Search friends..."
                className="pl-10 h-10 rounded-2xl bg-muted/40 focus:bg-background transition"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          <hr />

          <SidebarGroupContent>
            <SidebarMenu className="space-y-4">
              {filtered?.length === 0 && (
                <p className="text-sm text-muted-foreground px-2 py-2">
                  No friends found
                </p>
              )}

              {sortedFriends?.map((friend) => {
                const userThreadId = [me?.userId, friend.friendId]
                  .sort()
                  .join("_");

                const lastMessage =
                  messages?.filter((m) => m.threadId === userThreadId).at(-1)
                    ?.content ?? "No messages yet";

                return (
                  <SidebarMenuItem key={friend.friendId}>
                    <button
                      onClick={() => {
                        setPartnerId(friend.friendId);
                        setSelectedUserId(friend.friendId);
                      }}
                      className={cn(
                        "w-full flex items-center gap-4 rounded-2xl px-3 py-3 text-left transition-all duration-150",
                        selectedUserId === friend.friendId &&
                          "bg-primary text-primary-foreground",
                      )}
                    >
                      <Avatar className="h-10 w-10 border shadow-sm">
                        <AvatarImage src={friend.friendProfileImage} />
                        <AvatarFallback className="bg-primary/10 text-sm">
                          {friend.friendName?.charAt(0)?.toUpperCase() ?? "?"}
                        </AvatarFallback>
                      </Avatar>

                      <div className="flex flex-col leading-tight overflow-hidden">
                        <span className="text-base font-medium">
                          {friend.friendName}
                        </span>

                        <span
                          className={cn(
                            "text-sm text-muted-foreground truncate",
                            selectedUserId === friend.friendId &&
                              "text-primary-foreground",
                          )}
                        >
                          {lastMessage}
                        </span>
                      </div>
                    </button>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="p-3 space-y-3 border-t">
        <div className="flex items-center gap-3 px-2">
          <Avatar className="h-9 w-9 border shadow-sm">
            <AvatarImage src={me?.profileImage} />
            <AvatarFallback className="bg-primary/10 text-sm">
              {me?.name?.charAt(0)?.toUpperCase() ?? "?"}
            </AvatarFallback>
          </Avatar>

          <div className="flex flex-col leading-tight">
            <span className="text-sm font-medium">{me?.name}</span>
            <span className="text-xs text-muted-foreground">{me?.email}</span>
          </div>
        </div>

        <SignOutButton redirectUrl="/sign-in">
          <Button
            variant="outline"
            className="w-full justify-center gap-3 rounded-2xl py-3"
          >
            <LogOut className="h-5 w-5" />
            Sign out
          </Button>
        </SignOutButton>
      </SidebarFooter>
    </Sidebar>
  );
};
