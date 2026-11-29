import { useState } from "react";
import { authApi } from "../api/auth";
import { Card } from "../components/Card";
import { Button } from "../components/ui/button";
export function AccountPage({
  onPasswordChanged,
}: {
  onPasswordChanged: () => void;
}) {
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  return (
    <Card
      title="Change password"
      subtitle="You will be signed out after changing your password"
    >
      {error && (
        <div className="alert error" role="alert">
          {error}
        </div>
      )}
      <form
        onSubmit={async (event) => {
          event.preventDefault();
          const form = event.currentTarget;
          const data = new FormData(form);
          const next = String(data.get("newPassword"));
          if (next !== data.get("confirmPassword")) {
            setError("New passwords do not match.");
            return;
          }
          setError("");
          setPending(true);
          try {
            await authApi.changePassword(
              String(data.get("currentPassword")),
              next,
            );
            form.reset();
            onPasswordChanged();
          } catch (error) {
            setError(
              error instanceof Error
                ? error.message
                : "Unable to change password.",
            );
          } finally {
            setPending(false);
          }
        }}
      >
        <label>
          Current password
          <input
            name="currentPassword"
            type="password"
            autoComplete="current-password"
            required
          />
        </label>
        <label>
          New password
          <input
            name="newPassword"
            type="password"
            autoComplete="new-password"
            required
            minLength={12}
            maxLength={72}
          />
        </label>
        <label>
          Confirm new password
          <input
            name="confirmPassword"
            type="password"
            autoComplete="new-password"
            required
            minLength={12}
            maxLength={72}
          />
        </label>
        <Button type="submit" disabled={pending}>
          Update password
        </Button>
      </form>
    </Card>
  );
}
