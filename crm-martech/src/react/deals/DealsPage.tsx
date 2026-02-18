// src/react/deals/DealsPage.tsx
import * as React from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Box,
  Paper,
  Typography,
  CircularProgress,
  Button,
  MenuItem,
  Select,
} from "@mui/material";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";

type DealStage = "new" | "qualified" | "proposal" | "won" | "lost";

type Deal = {
  id: string;
  title: string;
  amount: number;
  stage: DealStage;
  contactId: string;
  company?: string;
  createdAt: string;
  updatedAt: string;
};

const STAGES: { key: DealStage; label: string }[] = [
  { key: "new", label: "New" },
  { key: "qualified", label: "Qualified" },
  { key: "proposal", label: "Proposal" },
  { key: "won", label: "Won" },
  { key: "lost", label: "Lost" },
];

async function fetchDeals(): Promise<{ items: Deal[] }> {
  const res = await fetch("/api/deals");
  if (!res.ok) throw new Error("Failed to load deals");
  return res.json();
}

async function updateDealStage({
  id,
  stage,
}: {
  id: string;
  stage: DealStage;
}) {
  const res = await fetch(`/api/deals/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ stage }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || "Failed to update deal");
  }
  return res.json();
}

function money(n: number) {
  return new Intl.NumberFormat(undefined, {
    style: "currency",
    currency: "USD",
  }).format(n);
}

export default function DealsPage() {
  const qc = useQueryClient();

  const dealsQ = useQuery({
    queryKey: ["deals"],
    queryFn: fetchDeals,
  });

  const moveMutation = useMutation({
    mutationFn: updateDealStage,
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ["deals"] });
      // (optional) if you want attribution to update immediately when moving to Won:
      await qc.invalidateQueries({ queryKey: ["attribution"] });
    },
  });

  const grouped = React.useMemo(() => {
    const items = dealsQ.data?.items ?? [];
    const map = new Map<DealStage, Deal[]>();
    for (const s of STAGES) map.set(s.key, []);
    for (const d of items) map.get(d.stage)?.push(d);
    return map;
  }, [dealsQ.data]);

  const items = dealsQ.data?.items ?? [];
  const stageStats = STAGES.map((s) => {
    const list = grouped.get(s.key) ?? [];
    const total = list.reduce((sum, d) => sum + d.amount, 0);
    return {
      stage: s.label,
      count: list.length,
      value: total,
    };
  });

  const totalDeals = items.length;
  const pipelineValue = items.reduce((sum, d) => sum + d.amount, 0);

  return (
    <Box sx={{ display: "grid", gap: 2 }}>
      <Typography variant="h5" fontWeight={700}>
        Deals Pipeline
      </Typography>

      {dealsQ.isLoading && (
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
          <CircularProgress size={18} />
          <Typography variant="body2">Loading deals…</Typography>
        </Box>
      )}

      {dealsQ.isError && (
        <Typography color="error" variant="body2">
          {(dealsQ.error as Error).message}
        </Typography>
      )}

      {!dealsQ.isLoading && !dealsQ.isError && (
        <>
          {/* Analytics */}
          <Paper sx={{ p: 2, display: "grid", gap: 1.5 }}>
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: { xs: "1fr", md: "repeat(2, 1fr)" },
                gap: 1.5,
              }}
            >
              <Paper variant="outlined" sx={{ p: 1.5 }}>
                <Typography variant="caption" sx={{ opacity: 0.7 }}>
                  Total deals
                </Typography>
                <Typography fontWeight={800}>{totalDeals}</Typography>
              </Paper>

              <Paper variant="outlined" sx={{ p: 1.5 }}>
                <Typography variant="caption" sx={{ opacity: 0.7 }}>
                  Pipeline value
                </Typography>
                <Typography fontWeight={800}>{money(pipelineValue)}</Typography>
              </Paper>
            </Box>

            <Typography fontWeight={800}>Deals by stage</Typography>

            <Box sx={{ width: "100%", height: 260 }}>
              <ResponsiveContainer>
                <BarChart data={stageStats}>
                  <XAxis dataKey="stage" interval={0} tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#2e7d32" />
                </BarChart>
              </ResponsiveContainer>
            </Box>
          </Paper>

          {/* Pipeline board */}
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", md: "repeat(5, 1fr)" },
              gap: 2,
              alignItems: "start",
            }}
          >
            {STAGES.map((s) => {
              const list = grouped.get(s.key) ?? [];
              const total = list.reduce((sum, d) => sum + d.amount, 0);

              return (
                <Paper key={s.key} sx={{ p: 1.5, display: "grid", gap: 1.25 }}>
                  <Box
                    sx={{
                      display: "flex",
                      justifyContent: "space-between",
                      gap: 1,
                    }}
                  >
                    <Typography fontWeight={800}>{s.label}</Typography>
                    <Typography variant="caption" sx={{ opacity: 0.7 }}>
                      {list.length} • {money(total)}
                    </Typography>
                  </Box>

                  <Box sx={{ display: "grid", gap: 1 }}>
                    {list.map((d) => (
                      <Paper key={d.id} variant="outlined" sx={{ p: 1.25 }}>
                        <Typography fontWeight={700} variant="body2">
                          {d.title}
                        </Typography>
                        <Typography variant="caption" sx={{ opacity: 0.75 }}>
                          {money(d.amount)} {d.company ? `• ${d.company}` : ""}
                        </Typography>

                        <Box
                          sx={{
                            display: "flex",
                            gap: 1,
                            mt: 1,
                            alignItems: "center",
                          }}
                        >
                          <Select
                            size="small"
                            value={d.stage}
                            onChange={(e) =>
                              moveMutation.mutate({
                                id: d.id,
                                stage: e.target.value as DealStage,
                              })
                            }
                            disabled={moveMutation.isPending}
                          >
                            {STAGES.map((opt) => (
                              <MenuItem key={opt.key} value={opt.key}>
                                {opt.label}
                              </MenuItem>
                            ))}
                          </Select>

                          <Button
                            size="small"
                            onClick={() =>
                              (window.location.href = `/contacts/${d.contactId}`)
                            }
                          >
                            View contact
                          </Button>
                        </Box>
                      </Paper>
                    ))}

                    {list.length === 0 && (
                      <Typography variant="body2" sx={{ opacity: 0.65 }}>
                        No deals.
                      </Typography>
                    )}
                  </Box>
                </Paper>
              );
            })}
          </Box>
        </>
      )}
    </Box>
  );
}
