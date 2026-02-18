import * as React from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ThemeProvider } from "@mui/material/styles";
import CssBaseline from "@mui/material/CssBaseline";
import Snackbar from "@mui/material/Snackbar";
import Alert from "@mui/material/Alert";
import { theme } from "./theme";

const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 30_000, retry: 1 } },
});

async function startMsw() {
  if (typeof window === "undefined") return;
  if (import.meta.env.PROD) return;
  const { worker } = await import("../mocks/browser");
  await worker.start({ onUnhandledRequest: "bypass" });
}

export function AppProviders({ children }: { children: React.ReactNode }) {
  const [toast, setToast] = React.useState<{
    msg: string;
    sev: "success" | "error";
  } | null>(null);

  React.useEffect(() => {
    // start MSW only in browser
    startMsw();

    // expose toast helper only in browser
    (window as any).__toast = (
      msg: string,
      sev: "success" | "error" = "success",
    ) => setToast({ msg, sev });

    return () => {
      // cleanup (optional)
      try {
        delete (window as any).__toast;
      } catch {}
    };
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        {children}

        <Snackbar
          open={!!toast}
          autoHideDuration={2400}
          onClose={() => setToast(null)}
          anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
        ></Snackbar>
      </ThemeProvider>
    </QueryClientProvider>
  );
}
