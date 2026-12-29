import {pgTable,uuid,varchar,integer,text,timestamp,uniqueIndex,index,check} from "drizzle-orm/pg-core";
import {sql} from "drizzle-orm";
import { users } from "@/core/database/schema";
import type {ModerationStatus} from "./ratings-core";

export const libraryRatings=pgTable("developer_library_ratings",{
  id:uuid("id").primaryKey().defaultRandom(),
  userId:uuid("user_id").notNull().references(()=>users.id,{onDelete:"cascade"}),
  itemId:varchar("item_id",{length:120}).notNull(),
  rating:integer("rating").notNull(),
  reviewText:text("review_text"),
  reviewStatus:varchar("review_status",{length:16}).$type<ModerationStatus>().notNull().default("none"),
  revision:integer("revision").notNull().default(1),
  createdAt:timestamp("created_at",{withTimezone:true}).notNull().defaultNow(),
  updatedAt:timestamp("updated_at",{withTimezone:true}).notNull().defaultNow(),
},t=>[
  uniqueIndex("idx_devlib_rating_user_item").on(t.userId,t.itemId),
  index("idx_devlib_rating_item").on(t.itemId),
  index("idx_devlib_review_moderation").on(t.reviewStatus,t.updatedAt,t.id),
  check("ck_devlib_rating_value",sql.raw("rating BETWEEN 1 AND 5")),
  check("ck_devlib_rating_item",sql.raw("item_id ~ '^(three|repo):[a-z0-9_-]{1,115}$'")),
  check("ck_devlib_review_status",sql.raw("(review_text IS NULL AND review_status = 'none') OR (review_text IS NOT NULL AND char_length(review_text) BETWEEN 1 AND 1000 AND octet_length(review_text) <= 4000 AND review_status IN ('pending','published','hidden'))")),
  check("ck_devlib_rating_revision",sql.raw("revision >= 1")),
]);
