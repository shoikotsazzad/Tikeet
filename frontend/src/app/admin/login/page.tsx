import { RoleLoginForm } from "@/components/RoleLoginForm";

export default function AdminLoginPage() {
  return (
    <RoleLoginForm
      expectedRole="admin"
      roleLabel="Admin"
      successRedirect="/admin"
    />
  );
}
