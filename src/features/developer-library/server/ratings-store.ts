import {and,asc,count,desc,eq,inArray,isNotNull,isNull,lte,or,sql} from "drizzle-orm";
import {db} from "@/core/database";
import {users} from "@/core/database/schema";
import {libraryRatings as t} from "./ratings-schema";
import type {RatingStore,Principal,RatingInput,ModerationStatus} from "./ratings-core";
import {buildRatingUpsert} from "./ratings-sql";

const rowFields={id:t.id,itemId:t.itemId,rating:t.rating,reviewText:t.reviewText,reviewStatus:t.reviewStatus,revision:t.revision,updatedAt:t.updatedAt};
const active=()=>and(eq(users.isBanned,false),or(isNull(users.mutedUntil),lte(users.mutedUntil,sql`now()`)));
const owns=(p:Principal)=>and(eq(users.id,p.userId),eq(users.wallet,p.wallet),active());
export const ratingStore:RatingStore={
  async aggregates(ids){
    if(!ids.length)return [];
    const rows=await db.select({
      itemId:t.itemId,ratingCount:count(t.id),
      ratingSum:sql<number>`sum(${t.rating})`.mapWith(Number),
      reviewCount:sql<number>`count(*) filter (where ${t.reviewStatus} = 'published' and ${t.reviewText} is not null)`.mapWith(Number)
    }).from(t).innerJoin(users,and(eq(users.id,t.userId),eq(users.isBanned,false))).where(inArray(t.itemId,[...ids])).groupBy(t.itemId);
    return rows;
  },
  async reviews(itemId,limit,offset){
    return db.select(rowFields).from(t).innerJoin(users,and(eq(users.id,t.userId),eq(users.isBanned,false)))
      .where(and(eq(t.itemId,itemId),eq(t.reviewStatus,"published"),isNotNull(t.reviewText)))
      .orderBy(desc(t.updatedAt),asc(t.id)).limit(limit).offset(offset);
  },
  async own(userId,itemId){
    const [row]=await db.select(rowFields).from(t).where(and(eq(t.userId,userId),eq(t.itemId,itemId))).limit(1);return row??null;
  },
  async account(p){
    const [row]=await db.select({id:users.id}).from(users).where(owns(p)).limit(1);
    return row?"active":"forbidden";
  },
  async write(p:Principal,input:RatingInput){
    const result=await db.execute(buildRatingUpsert(p,input));
    if(!result.rows.length)return null;
    const row=result.rows[0] as Record<string,unknown>;
    const updatedAt=new Date(row.updatedAt as string|Date);
    if(!Number.isFinite(updatedAt.valueOf()))throw Error("Invalid rating timestamp");
    return {id:String(row.id),itemId:String(row.itemId),rating:Number(row.rating),reviewText:row.reviewText===null?null:String(row.reviewText),reviewStatus:row.reviewStatus as ModerationStatus,revision:Number(row.revision),updatedAt};
  },
  async moderationQueue(status,limit,offset){
    return db.select(rowFields).from(t).where(and(eq(t.reviewStatus,status),isNotNull(t.reviewText))).orderBy(asc(t.updatedAt),asc(t.id)).limit(limit).offset(offset);
  },
  async moderate(id,revision,decision,approvedIds){
    if(decision==="approve"&&!approvedIds.length)return null;
    const criteria=and(eq(t.id,id),eq(t.revision,revision),isNotNull(t.reviewText),
      decision==="approve"?and(eq(t.reviewStatus,"pending"),inArray(t.itemId,[...approvedIds])):inArray(t.reviewStatus,["pending","published"]));
    const [row]=await db.update(t).set({reviewStatus:decision==="approve"?"published":"hidden",revision:sql<number>`${t.revision} + 1`,updatedAt:sql`now()`}).where(criteria).returning(rowFields);
    return row??null;
  }
};
