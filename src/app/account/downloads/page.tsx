import { redirect } from "next/navigation";

export default function AccountDownloadsPage() {
  redirect("/store/account?section=downloads");
}