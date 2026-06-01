import { RouterProvider } from "react-router-dom";
import { router } from "@/app/router";
import QueryProvider from "@/app/providers/QueryProvider";
import { AuthProvider } from "./lib/hooks/useAuth";
import { ThemeProvider } from "@/app/providers/ThemeProvider";

export default function App() {
    return (
        <ThemeProvider>
            <AuthProvider>
                <QueryProvider>
                    <RouterProvider router={router} />
                </QueryProvider>
            </AuthProvider>
        </ThemeProvider>
    );
}
