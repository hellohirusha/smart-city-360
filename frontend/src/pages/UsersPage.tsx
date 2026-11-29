import { useQuery, useQueryClient } from "@tanstack/react-query";
import { authApi } from "../api/auth";
import type { Runner } from "../api/types";
import { Card } from "../components/Card";
import { Button } from "../components/ui/button";
export function UsersPage({ run }: { run: Runner }) {
  const qc = useQueryClient();
  const users = useQuery({ queryKey: ["users"], queryFn: authApi.users });
  return (
    <div className="work-grid">
      <Card
        title="Create account"
        subtitle="Assign the appropriate access role"
      >
        <form
          onSubmit={(event) => {
            event.preventDefault();
            const form = event.currentTarget;
            const data = new FormData(form);
            void run(async () => {
              await authApi.createUser({
                username: String(data.get("username")),
                password: String(data.get("password")),
                role: String(data.get("role")),
              });
              form.reset();
              await qc.invalidateQueries({ queryKey: ["users"] });
            }, "Account created.");
          }}
        >
          <label>
            Username
            <input
              name="username"
              autoComplete="off"
              required
              minLength={3}
              maxLength={64}
              pattern="[A-Za-z0-9._-]+"
            />
          </label>
          <label>
            Temporary password
            <input
              name="password"
              type="password"
              autoComplete="new-password"
              required
              minLength={12}
              maxLength={72}
            />
          </label>
          <label>
            Role
            <select name="role">
              <option value="OPERATOR">Operator</option>
              <option value="ADMIN">Administrator</option>
            </select>
          </label>
          <Button type="submit">Create account</Button>
        </form>
      </Card>
      <Card title="Accounts" subtitle="Users with access to this workspace">
        {users.isError ? (
          <p>Unable to load accounts.</p>
        ) : users.isLoading ? (
          <p>Loading accounts...</p>
        ) : (
          users.data?.map((user) => (
            <div className="list-row" key={user.id}>
              <div className="row-main">
                <b>{user.username}</b>
                <small>{user.enabled ? "Active" : "Disabled"}</small>
              </div>
              <span className="tag">{user.role.toLowerCase()}</span>
            </div>
          ))
        )}
      </Card>
    </div>
  );
}
