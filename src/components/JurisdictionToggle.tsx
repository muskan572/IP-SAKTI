import type { MouseEvent } from "react";

import { Box, ToggleButton, ToggleButtonGroup } from "@mui/material";

import { Flag, Public } from "@mui/icons-material";

interface JurisdictionToggleProps {
  value: string;
  onChange: (value: string) => void;
}

export default function JurisdictionToggle({
  value,
  onChange,
}: JurisdictionToggleProps) {
  const handleChange = (
    _event: MouseEvent<HTMLElement>,
    newValue: string | null,
  ) => {
    if (newValue !== null) {
      onChange(newValue);
    }
  };

  return (
    <Box
      sx={{
        display: "inline-flex",
        bgcolor: "white",
        border: "1px solid #e4e8e3",
        borderRadius: 3,
        p: 0.5,
        boxShadow: "0 2px 6px rgba(53,75,64,0.06)",
      }}
    >
      <ToggleButtonGroup
        value={value}
        exclusive
        onChange={handleChange}
        aria-label="Select jurisdiction"
        sx={{
          gap: 0.5,
          "& .MuiToggleButtonGroup-grouped": {
            border: 0,
            borderRadius: "9px !important",
            margin: 0,
          },
        }}
      >
        <ToggleButton
          value="india"
          aria-label="India jurisdiction"
          sx={{
            px: 2,
            py: 1,
            fontSize: "0.85rem",
            fontWeight: 600,
            textTransform: "none",
            color: "#78847c",
            gap: 0.8,
            "&.Mui-selected": {
              background: "linear-gradient(135deg, #d88921, #bd7418)",
              color: "#ffffff",
              boxShadow: "0 3px 8px rgba(216,137,33,0.25)",
            },
            "&.Mui-selected:hover": {
              background: "#bd7418",
            },
            "&:hover": {
              bgcolor: "#fff4e5",
              color: "#a76513",
            },
          }}
        >
          <Flag sx={{ fontSize: 18 }} />
          India
        </ToggleButton>

        <ToggleButton
          value="international"
          aria-label="International jurisdiction"
          sx={{
            px: 2,
            py: 1,
            fontSize: "0.85rem",
            fontWeight: 600,
            textTransform: "none",
            color: "#78847c",
            gap: 0.8,
            "&.Mui-selected": {
              background: "linear-gradient(135deg, #3985d6, #2563a9)",
              color: "#ffffff",
              boxShadow: "0 3px 8px rgba(37,99,169,0.22)",
            },
            "&.Mui-selected:hover": {
              background: "#2563a9",
            },
            "&:hover": {
              bgcolor: "#edf5ff",
              color: "#2563a9",
            },
          }}
        >
          <Public sx={{ fontSize: 18 }} />
          International
        </ToggleButton>
      </ToggleButtonGroup>
    </Box>
  );
}
