import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

export const sendMessage = mutation({
  args: {
    threadId: v.string(),
    messageId: v.string(),
    senderId: v.string(),
    senderName: v.string(),
    content: v.string(),
  },
  handler: async (ctx, args) => {
    try {
      const newMessage = await ctx.db.insert("messages", {
        threadId: args.threadId,
        messageId: args.messageId,
        senderId: args.senderId,
        senderName: args.senderName,
        content: args.content,
        createdAt: Date.now(),
      });

      return newMessage;
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Unknown error";
      console.error(`[messages/sendMessage error]: ${message}`);
      throw new Error(message);
    }
  },
});
export const getMessages = query({
  args: {
    threadId: v.optional(v.string()),
  },

  handler: async (ctx, args) => {
    try {
      let messages;

      if (args.threadId) {
        messages = await ctx.db
          .query("messages")
          .filter((message) =>
            message.eq(message.field("threadId"), args.threadId),
          )
          .collect();
      } else {
        messages = await ctx.db.query("messages").collect();
      }

      return messages.sort((a, b) => a.createdAt - b.createdAt);
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Unknown error";
      console.error(`[messages/getMessage error]: ${message}`);
      throw new Error(message);
    }
  },
});
