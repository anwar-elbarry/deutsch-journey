import { redirect } from "next/navigation";

// "Heute" is now the start page.
export default function OldTodayPage() {
  redirect("/");
}
