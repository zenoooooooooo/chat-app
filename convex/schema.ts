import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  users: defineTable({
    userId: v.string(),
    email: v.string(),
    createdAt: v.number(),
    name: v.string(),
    profileImage: v.optional(v.string()),
  })
    .index("by_userId", ["userId"])
    .index("by_name", ["name"])
    .index("by_email", ["email"]),

  /////////////////////////////////////////////////////

  messages: defineTable({
    threadId: v.string(),
    messageId: v.string(),
    senderId: v.string(),
    senderName: v.string(),
    content: v.optional(v.string()),
    attachments: v.optional(v.array(v.string())),
    createdAt: v.number(),
  })
    .index("by_conversation", ["threadId"])
    .index("by_messageId", ["messageId"])
    .index("by_sender", ["senderId"])
    .index("by_createdAt", ["createdAt"]),

  /////////////////////////////////////////////////////
  friends: defineTable({
    userId: v.string(),
    friendId: v.string(),
    friendshipId: v.optional(v.string()),
    createdAt: v.number(),
    userProfileImage: v.string(),
    friendProfileImage: v.string(),
    userName: v.string(),
    friendName: v.string(),
  }),

  requests: defineTable({
    fromId: v.string(),
    toId: v.string(),
    fromName: v.string(),
    toName: v.string(),
    status: v.string(),
    fromProfileImage: v.string(),
    toProfileImage: v.string(),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_toId", ["toId"])
    .index("by_fromId", ["fromId"])
    .index("by_status", ["status"]),
});
