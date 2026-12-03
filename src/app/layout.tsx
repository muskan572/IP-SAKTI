import type { ReactNode } from "react";
import { Box, CssBaseline } from "@mui/material";

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <>
      <CssBaseline />
      <Box
        sx={{
          minHeight: "100vh",
          bgcolor: "#faf7f0",
          color: "#3d342b",
          WebkitFontSmoothing: "antialiased",
        }}
      >
        {children}
      </Box>
    </>
  );
}
