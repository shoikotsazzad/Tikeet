import { RoleLoginForm } from "@/components/RoleLoginForm";

export default function StaffLoginPage() {
  return (
    <RoleLoginForm
      expectedRole="staff"
      roleLabel="Staff"
      successRedirect="/staff"
    />
  );
}
