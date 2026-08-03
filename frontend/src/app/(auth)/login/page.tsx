import Link from "next/link";
import { RoleLoginForm } from "@/components/RoleLoginForm";

export default function LoginPage() {
  return (
    <RoleLoginForm
      expectedRole="customer"
      roleLabel="Customer"
      heading="Log in"
      successRedirect="/"
      footer={
        <>
          <p className="mt-6 text-center text-sm text-muted-foreground">
            Don&apos;t have an account?{" "}
            <Link
              href="/register"
              className="font-medium text-primary hover:underline"
            >
              Sign up
            </Link>
          </p>
          <p className="mt-2 text-center text-sm text-muted-foreground">
            Want to sell tickets?{" "}
            <Link
              href="/organizer/register"
              className="font-medium text-primary hover:underline"
            >
              Become an organizer
            </Link>
          </p>
        </>
      }
    />
  );
}
