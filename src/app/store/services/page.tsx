import { redirect } from "next/navigation";

/** IMP-013: rate card lives on Creator Studio pricing. */
export default function StoreServicesRateCardRedirect() {
  redirect("/services/creative#pricing");
}