import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

export const areFriends = query({
  args: {
    userId1: v.string(),
    userId2: v.string(),
  },
  handler: async (ctx, args) => {
    try {
      const friendship = await ctx.db
        .query("friends")
        .filter((f) =>
          f.or(
            f.and(
              f.eq(f.field("userId"), args.userId1),
              f.eq(f.field("friendId"), args.userId2),
            ),
            f.and(
              f.eq(f.field("userId"), args.userId2),
              f.eq(f.field("friendId"), args.userId1),
            ),
          ),
        )
        .first();
      return {
        isFriend: !!friendship,
        friendshipId: friendship?._id,
      };
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Unknown error";
      console.error(`[friends/areFriends error]: ${message}`);
      throw new Error(message);
    }
  },
});

export const removeFriend = mutation({
  args: {
    friendshipId: v.string(),
  },
  handler: async (ctx, args) => {
    try {
      const friends = await ctx.db
        .query("friends")
        .filter((f) => f.eq(f.field("friendshipId"), args.friendshipId))
        .collect();

      if (friends.length === 0) {
        return { success: false, message: "Friendship not found" };
      }

      for (const f of friends) {
        await ctx.db.delete(f._id);
      }

      return { success: true };
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Unknown error";
      console.error(`[friends/removeFriend error]: ${message}`);
      throw new Error(message);
    }
  },
});

export const getUserFriends = query({
  args: {
    userId: v.string(),
  },
  handler: async (ctx, args) => {
    try {
      const friends = await ctx.db
        .query("friends")
        .filter((friend) => {
          return friend.eq(friend.field("userId"), args.userId);
        })
        .collect();

      return friends;
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Unknown error";
      console.error(`[friends/getUserFriends error]: ${message}`);
      throw new Error(message);
    }
  },
});
