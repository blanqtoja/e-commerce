import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/logout")({
    loader: async () => {
        await fetch("http://localhost:3000/auth/logout", {
            method: "POST",
            credentials: "include",
        });

        throw redirect({
            to: "/login",
        });
    },
});
