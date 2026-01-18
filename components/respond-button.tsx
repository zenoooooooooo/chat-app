"use client";

import { useState } from "react";
import { CheckIcon, XIcon, ChevronDownIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { ButtonGroup } from "@/components/ui/button-group";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";

import { fetchMutation } from "convex/nextjs";
import { api } from "@/convex/_generated/api";
import RequestType from "@/types/Request";

interface RespondButtonProps {
  request: RequestType;
  onRespond?: (status: "accepted" | "rejected") => void;
}

export const RespondButton: React.FC<RespondButtonProps> = ({
  request,
  onRespond,
}) => {
  const [loading, setLoading] = useState(false);

  const handleResponse = async (status: "accepted" | "rejected") => {
    try {
      setLoading(true);
      await fetchMutation(api.requests.respondToRequest, {
        requestId: request._id,

        userId: request.toId,
        friendId: request.fromId,

        userName: request.toName,
        friendName: request.fromName,

        userProfileImage: request.toProfileImage,
        friendProfileImage: request.fromProfileImage,

        status,

        friendshipId: status === "accepted" ? crypto.randomUUID() : undefined,
      });

      onRespond?.(status);
    } catch (error: unknown) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ButtonGroup>
      <Button variant="outline" disabled={loading}>
        Respond
      </Button>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" className="px-2!">
            <ChevronDownIcon className="w-4 h-4" />
          </Button>
        </DropdownMenuTrigger>

        <DropdownMenuContent
          align="end"
          className="[--radius:0.75rem] w-28 p-1"
        >
          <DropdownMenuGroup>
            <DropdownMenuItem
              className="flex items-center gap-2"
              onClick={() => handleResponse("accepted")}
            >
              <CheckIcon className="w-4 h-4 text-emerald-600" />
              Accept
            </DropdownMenuItem>
            <DropdownMenuItem
              className="flex items-center gap-2"
              onClick={() => handleResponse("rejected")}
            >
              <XIcon className="w-4 h-4 text-rose-600" />
              Reject
            </DropdownMenuItem>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    </ButtonGroup>
  );
};
