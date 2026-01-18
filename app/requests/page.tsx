"use client";
import Requests from "@/components/requests";
import { api } from "@/convex/_generated/api";
import { useAuth } from "@clerk/nextjs";
import { useQuery } from "convex/react";

const RequestsPage = () => {
  const { userId } = useAuth();

  const me = useQuery(api.users.readUser, {
    userId: userId!,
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
        <Requests className="" me={me} />
      </section>
    </main>
  );
};

export default RequestsPage;
