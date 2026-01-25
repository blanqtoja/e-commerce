import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/_auth")({
  loader: async () => {
    const res = await fetch("http://localhost:3000/auth/me", {
      credentials: "include",
    });

    if (!res.ok) {
      throw redirect({ to: "/login" });
    }

    return res.json();
  },
});
