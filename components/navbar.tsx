"use client";

import React, { useEffect, useRef, useState } from "react";
import { Menu, User, Users, Search, Menu as MenuIcon } from "lucide-react";
import { Button } from "./ui/button";

import { SidebarTrigger } from "./ui/sidebar";
import { Avatar, AvatarImage, AvatarFallback } from "./ui/avatar";
import { cn } from "@/lib/utils";
import { api } from "@/convex/_generated/api";
import { useQuery } from "convex/react";

import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";
import Link from "next/link";

interface NavigationBarProps {
  setSection: (section: string) => void;
  disabled: boolean;
  setSelectedUserId: (id: string) => void;
}

export const NavigationBar: React.FC<NavigationBarProps> = ({
  setSection,
  disabled,
  setSelectedUserId,
}) => {
  const users = useQuery(api.users.readAllUsers) || [];
  const [search, setSearch] = useState("");
  const [highlightedUserId, setHighlightedUserId] = useState<string | null>(
    null,
  );
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const filteredUsers = users.filter(
    (u) =>
      u.name?.toLowerCase().includes(search.toLowerCase()) ||
      u.email?.toLowerCase().includes(search.toLowerCase()),
  );

  const handleSelect = (userId: string) => {
    setHighlightedUserId(userId);
    setSelectedUserId(userId);
    setSearch("");
    setOpen(false);
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <nav className="shrink-0 bg-background absolute top-0 w-full z-50 border-b">
      <div className="flex items-center w-full px-4 py-2 gap-4 relative">
        <SidebarTrigger>
          <Button variant="ghost" size="icon">
            <Menu className="w-5 h-5" />
          </Button>
        </SidebarTrigger>

        <div className="relative flex-1 max-w-md" ref={containerRef}>
          <div className="flex items-center">
            <Search className="w-4 h-4 text-muted-foreground mr-2" />
            <input
              type="text"
              placeholder="Search users..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setOpen(e.target.value.length > 0);
              }}
              className="w-full h-10 px-3 rounded-lg border bg-background focus:outline-none focus:ring focus:ring-primary"
            />
          </div>

          {open && (
            <div className="absolute top-full left-0 w-full mt-1 max-h-64 overflow-y-auto rounded-lg border bg-background shadow-lg z-50">
              {filteredUsers.length === 0 && (
                <div className="p-2 text-sm text-muted-foreground">
                  No users found.
                </div>
              )}
              {filteredUsers.map((user) => (
                <div
                  key={user.userId}
                  className="flex items-center gap-3 px-3 py-2 hover:bg-muted/40 cursor-pointer rounded-md"
                  onClick={() => handleSelect(user.userId)}
                >
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={user.profileImage} />
                    <AvatarFallback>
                      {user.name?.[0]?.toUpperCase() ?? "?"}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex flex-col truncate">
                    <span className="text-sm font-medium truncate">
                      {user.name}
                    </span>
                    <span className="text-xs text-muted-foreground truncate">
                      {user.email}
                    </span>
                  </div>
                  <span
                    className={cn(
                      "ml-auto text-green-500 font-bold",
                      highlightedUserId === user.userId
                        ? "opacity-100"
                        : "opacity-0",
                    )}
                  >
                    ✓
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="hidden md:flex gap-2">
          <Button
            variant="outline"
            className="flex gap-2"
            onClick={() => setSection("profile")}
            disabled={disabled}
          >
            <User className="w-4 h-4" />
            <span className="hidden lg:inline">View Profile</span>
          </Button>

          <Button
            variant="outline"
            className="flex gap-2"
            onClick={() => setSection("requests")}
          >
            <Users className="w-4 h-4" />
            <span className="hidden lg:inline">Friend Requests</span>
          </Button>
        </div>

        <div className="md:hidden">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline">
                <MenuIcon className="w-5 h-5" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-44">
              <DropdownMenuItem asChild>
                <Link
                  href={`/profile/${highlightedUserId}`}
                  className="flex items-center gap-2"
                >
                  <User className="w-4 h-4" />
                  View Profile
                </Link>
              </DropdownMenuItem>

              <DropdownMenuItem asChild>
                <Link href="/requests" className="flex items-center gap-2">
                  <Users className="w-4 h-4" />
                  Friend Requests
                </Link>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </nav>
  );
};
