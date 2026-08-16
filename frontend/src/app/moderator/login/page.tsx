import { RoleLoginForm } from "@/components/RoleLoginForm";

export default function ModeratorLoginPage() {
  return (
    <RoleLoginForm
      expectedRole="moderator"
      roleLabel="Moderator"
      successRedirect="/moderator"
    />
  );
}
