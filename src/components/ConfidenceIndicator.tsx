import { useState } from "react";

import {
  Box,
  Collapse,
  IconButton,
  LinearProgress,
  Stack,
  Typography,
} from "@mui/material";

import { KeyboardArrowDown, KeyboardArrowUp } from "@mui/icons-material";

interface ConfidenceBreakdown {
  retrievalRelevance: number;
  sourceAuthority: number;
  citationCoverage: number;
  currentVersionStatus: number;
  evidenceAgreement: number;
  jurisdictionMatch: number;
}

interface ConfidenceIndicatorProps {
  score: number;
  breakdown?: ConfidenceBreakdown;
}

export default function ConfidenceIndicator({
  score,
  breakdown,
}: ConfidenceIndicatorProps) {
  const [expanded, setExpanded] = useState(false);

  const getColor = () => {
    if (score >= 70) {
      return {
        bar: "#4b9b65",
        text: "#357448",
        label: "Strong Evidence",
      };
    }

    if (score >= 40) {
      return {
        bar: "#d88921",
        text: "#a76513",
        label: "Moderate Evidence",
      };
    }

    if (score >= 20) {
      return {
        bar: "#e9a23b",
        text: "#a66b15",
        label: "Limited Evidence",
      };
    }

    return {
      bar: "#dc5555",
      text: "#b42318",
      label: "Insufficient",
    };
  };

  const { bar, text, label } = getColor();

  const breakdownLabels: Record<string, string> = {
    retrievalRelevance: "Retrieval Relevance",
    sourceAuthority: "Source Authority",
    citationCoverage: "Citation Coverage",
    currentVersionStatus: "Version Currency",
    evidenceAgreement: "Evidence Agreement",
    jurisdictionMatch: "Jurisdiction Match",
  };

  const getBreakdownColor = (value: number) => {
    if (value >= 70) return "#72aa7c";
    if (value >= 40) return "#d88921";
    return "#dc7777";
  };

  const safeScore = Math.min(100, Math.max(0, score));

  return (
    <Box sx={{ width: "100%", maxWidth: 480 }}>
      {/* Main Evidence Indicator */}
      <Stack
        direction="row"
        spacing={1}
        sx={{
          alignItems: "center",
          flexWrap: "wrap",
        }}
      >
        <Typography
          variant="caption"
          sx={{
            fontWeight: 600,
            color: "#78847c",
          }}
        >
          Evidence:
        </Typography>

        {/* Progress Bar */}
        <Box sx={{ width: 80 }}>
          <LinearProgress
            variant="determinate"
            value={safeScore}
            sx={{
              height: 8,
              borderRadius: 5,
              bgcolor: "#e5e8e1",
              "& .MuiLinearProgress-bar": {
                bgcolor: bar,
                borderRadius: 5,
                transition: "transform 0.5s ease",
              },
            }}
          />
        </Box>

        {/* Percentage */}
        <Typography
          variant="caption"
          sx={{
            fontWeight: 700,
            color: text,
          }}
        >
          {score}%
        </Typography>

        {/* Evidence Label */}
        <Typography
          variant="caption"
          sx={{
            color: "#929b94",
          }}
        >
          ({label})
        </Typography>

        {/* Expand / Collapse */}
        {breakdown && (
          <IconButton
            size="small"
            onClick={() => setExpanded(!expanded)}
            aria-label={
              expanded
                ? "Hide confidence breakdown"
                : "Show confidence breakdown"
            }
            sx={{
              color: "#78847c",
              p: 0.3,
              "&:hover": {
                color: "#bd791e",
                bgcolor: "#fff4e5",
              },
            }}
          >
            {expanded ? (
              <KeyboardArrowUp fontSize="small" />
            ) : (
              <KeyboardArrowDown fontSize="small" />
            )}
          </IconButton>
        )}
      </Stack>

      {/* Confidence Breakdown */}
      {breakdown && (
        <Collapse in={expanded} timeout="auto">
          <Box
            sx={{
              mt: 1.5,
              p: 1.5,
              bgcolor: "#f5f5ef",
              borderRadius: 2,
              border: "1px solid #e4e8e3",
            }}
          >
            <Typography
              variant="caption"
              sx={{
                fontWeight: 700,
                color: "#354b40",
                display: "block",
                mb: 1.5,
              }}
            >
              Evidence Breakdown
            </Typography>

            <Stack spacing={1.3}>
              {Object.entries(breakdown).map(([key, value]) => {
                const safeValue = Math.min(100, Math.max(0, value));

                return (
                  <Stack
                    key={key}
                    direction="row"
                    spacing={1}
                    sx={{
                      alignItems: "center",
                    }}
                  >
                    {/* Parameter Name */}
                    <Typography
                      variant="caption"
                      sx={{
                        width: 135,
                        flexShrink: 0,
                        color: "#78847c",
                        fontSize: "0.7rem",
                      }}
                    >
                      {breakdownLabels[key] || key}
                    </Typography>

                    {/* Individual Progress */}
                    <Box sx={{ flex: 1 }}>
                      <LinearProgress
                        variant="determinate"
                        value={safeValue}
                        sx={{
                          height: 6,
                          borderRadius: 5,
                          bgcolor: "#e1e5de",
                          "& .MuiLinearProgress-bar": {
                            bgcolor: getBreakdownColor(value),
                            borderRadius: 5,
                          },
                        }}
                      />
                    </Box>

                    {/* Percentage */}
                    <Typography
                      variant="caption"
                      sx={{
                        width: 34,
                        textAlign: "right",
                        color: "#78847c",
                        fontWeight: 600,
                        fontSize: "0.7rem",
                      }}
                    >
                      {value}%
                    </Typography>
                  </Stack>
                );
              })}
            </Stack>
          </Box>
        </Collapse>
      )}
    </Box>
  );
}
