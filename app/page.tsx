"use client";
import { useState } from "react";
import { SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import MessageUser from "@/components/message-user";

import { useAuth } from "@clerk/nextjs";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import Profile from "@/components/profile";
import Requests from "@/components/requests";

export default function Home() {
  const { userId } = useAuth();

  const [partnerId, setPartnerId] = useState("");
  const threadId = [userId, partnerId].sort().join("_");

  const me = useQuery(api.users.readUser, {
    userId: userId!,
  });

  const partner = useQuery(api.users.readUser, {
    userId: partnerId,
  });

  const [section, setSection] = useState("profile");

 

  if (!me) {
    return (
      <section className="hidden lg:block min-h-screen w-1/2 flex-col items-center border-l">
        <p className="flex items-center justify-center text-center w-full h-full">
          Please sign-in first
        </p>
      </section>
    );
  }

  return (
    <SidebarProvider>
      <AppSidebar setPartnerId={setPartnerId} me={me} />
      <main className="flex w-full flex-row items-center">
        <MessageUser
          setSelectedUserId={setPartnerId}
          threadId={threadId}
          partner={partner}
          userId={me.userId}
          name={me.name}
          setSection={setSection}
        />
        {section === "profile" ? (
          <Profile
            me={me}
            user={partner}
            className="hidden lg:block w-1/2 border-l"
          />
        ) : section === "requests" ? (
          <Requests className="hidden lg:block w-1/2 border-l" me={me} />
        ) : null}
      </main>
    </SidebarProvider>
  );
}
