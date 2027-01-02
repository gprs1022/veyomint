import { redirect } from "next/navigation";

export default function AccountOrdersPage() {
  redirect("/store/account?section=orders");
}