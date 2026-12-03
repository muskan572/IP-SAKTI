import {
  Box,
  Chip,
  Divider,
  IconButton,
  Link,
  Paper,
  Stack,
  Typography,
} from "@mui/material";

import { MenuBook, OpenInNew, DescriptionOutlined } from "@mui/icons-material";

export interface Citation {
  citation: string;
  title: string;
  sourceUrl: string | null;
  relevance: string;
}

interface CitationCardProps {
  citations: Citation[];
}

export default function CitationCard({ citations }: CitationCardProps) {
  if (!citations || citations.length === 0) {
    return null;
  }

  const getRelevanceStyle = (relevance: string) => {
    switch (relevance) {
      case "High":
        return {
          bgcolor: "#e5f2e8",
          color: "#357448",
          borderColor: "#b8d9c0",
        };

      case "Medium":
        return {
          bgcolor: "#fff2dc",
          color: "#a76513",
          borderColor: "#f0d5a6",
        };

      default:
        return {
          bgcolor: "#f0f1ed",
          color: "#66736a",
          borderColor: "#dce0d9",
        };
    }
  };

  return (
    <Paper
      elevation={0}
      sx={{
        mt: 2,
        bgcolor: "#ffffff",
        border: "1px solid #e4e8e3",
        borderRadius: 3,
        overflow: "hidden",
      }}
    >
      {/* Citation Header */}
      <Box
        sx={{
          px: 2,
          py: 1.5,
          bgcolor: "#f5f5ef",
          display: "flex",
          alignItems: "center",
          gap: 1,
          borderBottom: "1px solid #e4e8e3",
        }}
      >
        <MenuBook
          sx={{
            fontSize: 19,
            color: "#59685f",
          }}
        />

        <Typography
          variant="subtitle2"
          sx={{
            fontWeight: 700,
            color: "#354b40",
          }}
        >
          Sources & Citations ({citations.length})
        </Typography>
      </Box>

      {/* Citation List */}
      <Stack divider={<Divider sx={{ borderColor: "#edf0e9" }} />}>
        {citations.map((cite, index) => (
          <Box
            key={index}
            sx={{
              px: 2,
              py: 1.8,
              transition: "background-color 0.2s ease",
              "&:hover": {
                bgcolor: "#fffaf1",
              },
            }}
          >
            <Stack
              direction="row"
              spacing={1.5}
              sx={{
                alignItems: "flex-start",
                justifyContent: "space-between",
              }}
            >
              {/* Citation Information */}
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography
                  variant="body2"
                  sx={{
                    fontWeight: 700,
                    color: "#354b40",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}
                  title={cite.title}
                >
                  {cite.title}
                </Typography>

                <Stack
                  direction="row"
                  spacing={0.6}
                  sx={{
                    alignItems: "flex-start",
                    mt: 0.7,
                  }}
                >
                  <DescriptionOutlined
                    sx={{
                      fontSize: 15,
                      color: "#89948c",
                      mt: 0.2,
                    }}
                  />

                  <Typography
                    variant="caption"
                    sx={{
                      color: "#78847c",
                      lineHeight: 1.6,
                      overflowWrap: "anywhere",
                    }}
                  >
                    {cite.citation}
                  </Typography>
                </Stack>
              </Box>

              {/* Relevance and Source Link */}
              <Stack
                direction="row"
                spacing={0.5}
                sx={{
                  alignItems: "center",
                  flexShrink: 0,
                }}
              >
                <Chip
                  label={cite.relevance}
                  size="small"
                  variant="outlined"
                  sx={{
                    ...getRelevanceStyle(cite.relevance),
                    height: 25,
                    fontSize: "0.7rem",
                    fontWeight: 700,
                    borderRadius: 5,
                  }}
                />

                {cite.sourceUrl && (
                  <Link
                    href={cite.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Open source: ${cite.title}`}
                    underline="none"
                  >
                    <IconButton
                      size="small"
                      sx={{
                        color: "#d88921",
                        "&:hover": {
                          bgcolor: "#fff0d7",
                          color: "#a76513",
                        },
                      }}
                    >
                      <OpenInNew sx={{ fontSize: 17 }} />
                    </IconButton>
                  </Link>
                )}
              </Stack>
            </Stack>
          </Box>
        ))}
      </Stack>
    </Paper>
  );
}
