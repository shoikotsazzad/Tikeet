import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { AccountView } from "./account-view";

export default async function AccountPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role !== "customer") redirect("/");

  return <AccountView name={user.name} email={user.email} role={user.role} />;
}
