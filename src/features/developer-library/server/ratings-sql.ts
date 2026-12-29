import {sql} from "drizzle-orm";
import type {Principal,RatingInput} from "./ratings-core";

export function buildRatingUpsert(p:Principal,input:RatingInput){
  return sql`
      insert into developer_library_ratings (user_id,item_id,rating,review_text,review_status)
      select id,${input.itemId},${input.rating},${input.text},${input.text?"pending":"none"}
      from users where id=${p.userId}::uuid and wallet=${p.wallet}
        and is_banned=false and (muted_until is null or muted_until<=now())
      on conflict (user_id,item_id) do update set
        rating=excluded.rating,review_text=excluded.review_text,
        review_status=case when developer_library_ratings.review_text is distinct from excluded.review_text
                       then excluded.review_status else developer_library_ratings.review_status end,
        revision=developer_library_ratings.revision+1,updated_at=now()
      returning id,item_id as "itemId",rating,review_text as "reviewText",review_status as "reviewStatus",
                revision,updated_at as "updatedAt"
  `;
}
