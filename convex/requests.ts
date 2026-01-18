import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

export const sendRequest = mutation({
  args: {
    toId: v.string(),
    fromId: v.string(),
    fromName: v.string(),
    toName: v.string(),
    requestId: v.string(),
    fromProfileImage: v.string(),
    toProfileImage: v.string(),
  },
  handler: async (ctx, args) => {
    try {
      const newRequest = await ctx.db.insert("requests", {
        toId: args.toId,
        fromId: args.fromId,
        fromName: args.fromName,
        toName: args.toName,
        createdAt: Date.now(),
        updatedAt: Date.now(),
        fromProfileImage:
          args.fromProfileImage !== ""
            ? args.fromProfileImage
            : args.fromName.charAt(0).toUpperCase(),
        status: "pending",
        toProfileImage:
          args.toProfileImage !== ""
            ? args.toProfileImage
            : args.fromName.charAt(0).toUpperCase(),
      });

      return newRequest;
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Unknown error";
      console.error(`[requests/sendRequest error]: ${message}`);
      throw new Error(message);
    }
  },
});
export const respondToRequest = mutation({
  args: {
    requestId: v.id("requests"),
    userId: v.string(),
    friendId: v.string(),
    userName: v.string(),
    friendName: v.string(),
    status: v.string(),
    userProfileImage: v.string(),
    friendProfileImage: v.string(),
    friendshipId: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    try {
      const updateRequest = await ctx.db.patch(args.requestId, {
        status: args.status,
        updatedAt: Date.now(),
      });

      if (args.status === "accepted") {
        await ctx.db.insert("friends", {
          userId: args.userId,
          friendId: args.friendId,
          friendshipId: args.friendshipId,
          createdAt: Date.now(),
          userProfileImage: args.userProfileImage,
          friendProfileImage: args.friendProfileImage,
          userName: args.userName,
          friendName: args.friendName,
        });

        await ctx.db.insert("friends", {
          userId: args.friendId,
          friendId: args.userId,
          friendshipId: args.friendshipId,
          createdAt: Date.now(),
          userProfileImage: args.friendProfileImage,
          friendProfileImage: args.userProfileImage,
          userName: args.friendName,
          friendName: args.userName,
        });
      }

      await ctx.db.delete(args.requestId);

      return updateRequest;
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Unknown error";
      console.error(`[requests/respondToRequest error]: ${message}`);
      throw new Error(message);
    }
  },
});

export const getRequests = query({
  args: {
    toId: v.optional(v.string()),
    fromId: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    try {
      const requests = await ctx.db
        .query("requests")
        .filter((request) => {
          return (
            (!args.toId || request.eq(request.field("toId"), args.toId)) &&
            (!args.fromId || request.eq(request.field("fromId"), args.fromId))
          );
        })
        .collect();

      return requests;
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Unknown error";
      console.error(`[requests/getRequests error]: ${message}`);
      throw new Error(message);
    }
  },
});

export const cancelRequest = mutation({
  args: {
    requestId: v.id("requests"),
  },
  handler: async (ctx, args) => {
    try {
      await ctx.db.delete(args.requestId);
      return { success: true };
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Unknown error";
      console.error(`[requests/cancelRequest error]: ${message}`);
      throw new Error(message);
    }
  },
});
