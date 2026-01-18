"use client";
import Profile from "@/components/profile";
import { api } from "@/convex/_generated/api";
import { useAuth } from "@clerk/nextjs";
import { useQuery } from "convex/react";
import { useParams } from "next/navigation";

const ProfilePage = () => {
  const { userId } = useParams();
  const user = useQuery(api.users.readUser, {
    userId: userId as string,
  });

  const auth = useAuth();
  const myId = auth.userId;

  const me = useQuery(api.users.readUser, {
    userId: myId as string,
  });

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
    <main className="flex justify-center bg-background min-h-screen p-4">
      <section className="w-full max-w-md sm:max-w-lg lg:max-w-xl xl:max-w-2xl">
        <Profile user={user} className="" me={me} />
      </section>
    </main>
  );
};

export default ProfilePage;
