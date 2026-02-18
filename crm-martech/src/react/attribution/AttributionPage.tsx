import * as React from "react";
import { useQuery } from "@tanstack/react-query";
import { Box, Paper, Typography, CircularProgress, Chip } from "@mui/material";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";

type Item = {
  campaignId: string;
  name: string;
  channel: "email" | "ads" | "social";
  budget: number;
  revenue: number;
  conversions: number;
  roi: number | null;
};

async function fetchAttribution(): Promise<{ items: Item[] }> {
  const res = await fetch("/api/attribution");
  if (!res.ok) throw new Error("Failed to load attribution");
  return res.json();
}

function money(n: number) {
  return new Intl.NumberFormat(undefined, {
    style: "currency",
    currency: "USD",
  }).format(n);
}

export default function AttributionPage() {
  const q = useQuery({ queryKey: ["attribution"], queryFn: fetchAttribution });

  const items = q.data?.items ?? [];
  const totalRevenue = items.reduce((sum, i) => sum + i.revenue, 0);
  const totalConversions = items.reduce((sum, i) => sum + i.conversions, 0);
  const totalBudget = items.reduce((sum, i) => sum + i.budget, 0);
  const roi = totalBudget > 0 ? totalRevenue / totalBudget : null;

  const chartData = items.map((i) => ({
    name: i.name.length > 18 ? i.name.slice(0, 18) + "…" : i.name,
    revenue: i.revenue,
  }));

  return (
    <Box sx={{ display: "grid", gap: 2 }}>
      <Typography variant="h5" fontWeight={700}>
        Attribution (Last-touch)
      </Typography>

      <Paper sx={{ p: 2 }}>
        {q.isLoading && (
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
            <CircularProgress size={18} />
            <Typography variant="body2">Loading attribution…</Typography>
          </Box>
        )}

        {q.isError && (
          <Typography color="error" variant="body2">
            {(q.error as Error).message}
          </Typography>
        )}

        {!q.isLoading && !q.isError && (
          <Box sx={{ display: "grid", gap: 2 }}>
            {/* KPI tiles */}
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: { xs: "1fr", md: "repeat(4, 1fr)" },
                gap: 1.5,
              }}
            >
              <Paper variant="outlined" sx={{ p: 1.5 }}>
                <Typography variant="caption" sx={{ opacity: 0.7 }}>
                  Total revenue
                </Typography>
                <Typography fontWeight={800}>{money(totalRevenue)}</Typography>
              </Paper>

              <Paper variant="outlined" sx={{ p: 1.5 }}>
                <Typography variant="caption" sx={{ opacity: 0.7 }}>
                  Conversions
                </Typography>
                <Typography fontWeight={800}>{totalConversions}</Typography>
              </Paper>

              <Paper variant="outlined" sx={{ p: 1.5 }}>
                <Typography variant="caption" sx={{ opacity: 0.7 }}>
                  Total budget
                </Typography>
                <Typography fontWeight={800}>{money(totalBudget)}</Typography>
              </Paper>

              <Paper variant="outlined" sx={{ p: 1.5 }}>
                <Typography variant="caption" sx={{ opacity: 0.7 }}>
                  ROI
                </Typography>
                <Typography fontWeight={800}>
                  {roi === null ? "—" : `${roi.toFixed(2)}x`}
                </Typography>
              </Paper>
            </Box>

            {/* Chart */}
            <Paper variant="outlined" sx={{ p: 2 }}>
              <Typography fontWeight={800} sx={{ mb: 1 }}>
                Revenue by campaign
              </Typography>

              <Box sx={{ width: "100%", height: 280 }}>
                <ResponsiveContainer>
                  <BarChart data={chartData}>
                    <XAxis
                      dataKey="name"
                      interval={0}
                      tick={{ fontSize: 12 }}
                    />
                    <YAxis tick={{ fontSize: 12 }} />
                    <Tooltip />
                    <Bar dataKey="revenue" fill="#2e7d32" />
                  </BarChart>
                </ResponsiveContainer>
              </Box>

              <Typography variant="caption" sx={{ opacity: 0.7 }}>
                Tip: Mark a deal as <b>Won</b> and simulate campaign events to
                see revenue appear.
              </Typography>
            </Paper>

            {/* Details list */}
            <Box sx={{ display: "grid", gap: 1 }}>
              {items.map((it) => (
                <Paper key={it.campaignId} variant="outlined" sx={{ p: 1.5 }}>
                  <Box
                    sx={{
                      display: "flex",
                      justifyContent: "space-between",
                      gap: 1,
                    }}
                  >
                    <Box>
                      <Typography fontWeight={800}>{it.name}</Typography>
                      <Typography variant="body2" sx={{ opacity: 0.75 }}>
                        Revenue: {money(it.revenue)} • Conversions:{" "}
                        {it.conversions} • Budget: {money(it.budget)}
                        {it.roi === null ? "" : ` • ROI: ${it.roi.toFixed(2)}x`}
                      </Typography>
                    </Box>

                    <Chip
                      label={it.channel}
                      size="small"
                      sx={{ textTransform: "uppercase", fontWeight: 700 }}
                    />
                  </Box>
                </Paper>
              ))}

              {items.length === 0 && (
                <Typography variant="body2" sx={{ opacity: 0.7 }}>
                  No attribution data yet. Mark a deal as “Won” and simulate
                  campaign events.
                </Typography>
              )}
            </Box>
          </Box>
        )}
      </Paper>

      <Typography variant="caption" sx={{ opacity: 0.7 }}>
        How it works: for each Won deal, we find the most recent contact event
        with a campaignId and credit revenue to that campaign.
      </Typography>
    </Box>
  );
}
