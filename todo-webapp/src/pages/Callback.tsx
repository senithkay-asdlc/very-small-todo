import { useEffect, type ReactElement } from "react";
import { Box, Typography } from "@wso2/oxygen-ui";
import { handleCallback } from "../authz/session";

export function CallbackPage(): ReactElement {
  useEffect(() => {
    let cancelled = false;
    void handleCallback()
      .catch((err) => console.error("sign-in callback failed", err))
      .then(() => {
        if (!cancelled && window.location.pathname === "/callback") {
          window.location.replace("/");
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);
  return (
    <Box sx={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <Typography variant="body2" color="text.secondary">
        Signing you in…
      </Typography>
    </Box>
  );
}
