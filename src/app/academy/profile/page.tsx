import { redirect } from "next/navigation";

export default function AcademyProfileRedirect() {
  redirect("/account/profile");
}