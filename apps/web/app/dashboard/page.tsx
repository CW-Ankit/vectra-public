import { getSession } from "@vectra/auth";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import DashboardClient from "./dashboard-client";

export default async function DashboardPage() {
  const session = await getSession(await cookies());

  if (!session) {
    redirect("/login");
  }

  return <DashboardClient user={session.user} />;
}
