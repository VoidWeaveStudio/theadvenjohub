import {redirect} from "next/navigation";
import type {Metadata} from "next";
import {verifySession} from "@/core/auth/lib/session";
import {AdminLibraryReviews} from "@/features/developer-library/AdminLibraryReviews";
export const dynamic="force-dynamic";
export const metadata:Metadata={robots:{index:false,follow:false}};
export default async function AdminDeveloperLibraryPage(){
  const session=await verifySession();
  if(!session||session.role!=="admin")redirect("/admin/login");
  return <AdminLibraryReviews/>;
}
