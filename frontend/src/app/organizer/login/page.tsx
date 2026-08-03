import Link from "next/link";
import { RoleLoginForm } from "@/components/RoleLoginForm";

export default function OrganizerLoginPage() {
  return (
    <RoleLoginForm
      expectedRole="organizer"
      roleLabel="Organizer"
      successRedirect="/organizer/dashboard"
      footer={
        <p className="mt-6 text-center text-sm text-muted-foreground">
          Not registered yet?{" "}
          <Link
            href="/organizer/register"
            className="font-medium text-primary hover:underline"
          >
            Register as an organizer
          </Link>
        </p>
      }
    />
  );
}
