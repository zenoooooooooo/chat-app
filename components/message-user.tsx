"use client";
import { useForm } from "react-hook-form";
import UserType from "@/types/User";
import MessageFormValues from "@/types/MessageFormValues";

import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Button } from "./ui/button";
import { fetchMutation } from "convex/nextjs";
import { api } from "@/convex/_generated/api";
import { useQuery } from "convex/react";
import { AvatarFallback, Avatar, AvatarImage } from "./ui/avatar";
import { NavigationBar } from "./navbar";

interface MessageUserProps {
  threadId: string;
  partner: UserType | undefined | null;
  userId: string;
  name: string;
  setSection: (section: string) => void;
  setSelectedUserId: (selectedUserId: string) => void;
}

const MessageUser: React.FC<MessageUserProps> = ({
  threadId,
  partner,
  userId,
  name,
  setSection,
  setSelectedUserId,
}) => {
  const form = useForm<MessageFormValues>({
    defaultValues: {
      threadId: "",
      messageId: "",
      senderId: "",
      senderName: "",
      content: "",
    },
  });

  const onSubmit = async (values: MessageFormValues) => {
    const message = {
      ...values,
      messageId: crypto.randomUUID(),
      threadId: threadId,
      senderId: userId,
      senderName: name,
    };

    await fetchMutation(api.messages.sendMessage, message);
    console.log("Message sent:", message);
    form.reset({ ...message, content: "" });
  };

  const messages = useQuery(api.messages.getMessages, {
    threadId: threadId,
  });

  if (!threadId || !partner)
    return (
      <div className="flex flex-col h-screen w-full scroll-mt-14">
        <div className="shrink-0">
          <NavigationBar
            setSection={setSection}
            setSelectedUserId={setSelectedUserId}
            disabled
          />
        </div>
      </div>
    );

  return (
    <div className="flex flex-col h-screen w-full scroll-mt-14">
      <div className="shrink-0">
        <NavigationBar
          setSection={setSection}
          setSelectedUserId={setSelectedUserId}
          disabled={false}
        />
      </div>
      <div className="flex-1 overflow-auto p-4 pt-18">
        <div className="flex flex-col gap-1">
          {messages?.map((message, index) => {
            const isMe = message.senderId === userId;
            const nextMessage = messages?.[index + 1];
            const showAvatar =
              !nextMessage || nextMessage.senderId !== message.senderId;

            return (
              <div
                key={message.messageId}
                className={`flex items-end gap-3 ${
                  isMe ? "justify-end" : "justify-start"
                }`}
              >
                {!isMe && showAvatar && (
                  <Avatar className="border shadow-sm w-10 h-10 sm:w-12 sm:h-12">
                    <AvatarImage src={partner?.profileImage} />
                    <AvatarFallback className="bg-primary/10 text-base sm:text-lg">
                      {partner?.name.charAt(0)?.toUpperCase() ?? "?"}
                    </AvatarFallback>
                  </Avatar>
                )}

                {!isMe && !showAvatar && <div className="w-10 sm:w-12" />}

                <div
                  className={`inline-block lg:max-w-[45ch] md:max-w-[35ch] max-w-[25ch] px-6 py-4 wrap-break-word ${
                    isMe
                      ? "bg-primary text-primary-foreground rounded-tl-[30px] rounded-tr-[30px] rounded-bl-[30px] rounded-br-none text-base"
                      : "bg-accent text-accent-foreground rounded-tl-[30px] rounded-tr-[30px] rounded-br-[30px] rounded-bl-none text-base"
                  }`}
                >
                  <p className="text-base">{message.content}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="shrink-0 border-t p-4 bg-background">
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="flex items-center gap-2 w-full"
          >
            <FormField
              control={form.control}
              name="content"
              render={({ field }) => (
                <FormItem className="flex-1">
                  <FormLabel className="sr-only">Message</FormLabel>
                  <FormControl>
                    <input
                      {...field}
                      type="text"
                      placeholder={`Message to ${partner?.name}`}
                      className="w-full border rounded px-3 py-2 focus:outline-none focus:ring-2"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" className="px-4 py-2">
              Send
            </Button>
          </form>
        </Form>
      </div>
    </div>
  );
};

export default MessageUser;
