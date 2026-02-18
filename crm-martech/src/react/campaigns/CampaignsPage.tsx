import * as React from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Box,
  Paper,
  Typography,
  CircularProgress,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Stack,
  TextField,
  MenuItem,
  Chip,
} from "@mui/material";

type CampaignChannel = "email" | "ads" | "social";

type Campaign = {
  id: string;
  name: string;
  channel: CampaignChannel;
  budget: number;
  startDate: string;
  endDate?: string;
  createdAt: string;
  updatedAt: string;
};

async function fetchCampaigns(): Promise<{ items: Campaign[] }> {
  const res = await fetch("/api/campaigns");
  if (!res.ok) throw new Error("Failed to load campaigns");
  return res.json();
}

async function createCampaign(payload: {
  name: string;
  channel: CampaignChannel;
  budget: number;
  startDate: string;
  endDate?: string;
}) {
  const res = await fetch("/api/campaigns", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || "Failed to create campaign");
  }

  return res.json();
}

function fmtDate(iso: string) {
  return new Date(iso).toLocaleDateString();
}

export default function CampaignsPage() {
  const qc = useQueryClient();
  const campaignsQ = useQuery({
    queryKey: ["campaigns"],
    queryFn: fetchCampaigns,
  });

  const [open, setOpen] = React.useState(false);
  const [name, setName] = React.useState("");
  const [channel, setChannel] = React.useState<CampaignChannel>("email");
  const [budget, setBudget] = React.useState("0");
  const [startDate, setStartDate] = React.useState(() =>
    new Date().toISOString().slice(0, 10),
  );
  const [endDate, setEndDate] = React.useState("");

  const createMut = useMutation({
    mutationFn: createCampaign,
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ["campaigns"] });
      setName("");
      setChannel("email");
      setBudget("0");
      setStartDate(new Date().toISOString().slice(0, 10));
      setEndDate("");
      setOpen(false);
    },
  });

  return (
    <Box sx={{ display: "grid", gap: 2 }}>
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <Typography variant="h5" fontWeight={700}>
          Campaigns
        </Typography>

        <Button variant="contained" onClick={() => setOpen(true)}>
          Create Campaign
        </Button>
      </Box>

      <Paper sx={{ p: 2 }}>
        {campaignsQ.isLoading && (
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
            <CircularProgress size={18} />
            <Typography variant="body2">Loading campaigns…</Typography>
          </Box>
        )}

        {campaignsQ.isError && (
          <Typography color="error" variant="body2">
            {(campaignsQ.error as Error).message}
          </Typography>
        )}

        {!campaignsQ.isLoading && !campaignsQ.isError && (
          <Box sx={{ display: "grid", gap: 1 }}>
            {campaignsQ.data?.items.map((c) => (
              <Paper key={c.id} variant="outlined" sx={{ p: 1.5 }}>
                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    gap: 1,
                  }}
                >
                  <Box>
                    <Typography fontWeight={800}>{c.name}</Typography>
                    <Typography variant="body2" sx={{ opacity: 0.75 }}>
                      {fmtDate(c.startDate)}
                      {c.endDate ? ` → ${fmtDate(c.endDate)}` : ""} • Budget: $
                      {c.budget}
                    </Typography>
                  </Box>

                  <Chip
                    label={c.channel}
                    size="small"
                    sx={{ textTransform: "uppercase", fontWeight: 700 }}
                  />
                </Box>
              </Paper>
            ))}

            {(campaignsQ.data?.items?.length ?? 0) === 0 && (
              <Typography variant="body2" sx={{ opacity: 0.7 }}>
                No campaigns yet.
              </Typography>
            )}
          </Box>
        )}
      </Paper>

      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>Create Campaign</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField
              label="Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              fullWidth
            />

            <TextField
              select
              label="Channel"
              value={channel}
              onChange={(e) => setChannel(e.target.value as CampaignChannel)}
              fullWidth
            >
              <MenuItem value="email">Email</MenuItem>
              <MenuItem value="ads">Ads</MenuItem>
              <MenuItem value="social">Social</MenuItem>
            </TextField>

            <TextField
              label="Budget (USD)"
              value={budget}
              onChange={(e) => setBudget(e.target.value)}
              fullWidth
            />

            <TextField
              label="Start date"
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              InputLabelProps={{ shrink: true }}
              fullWidth
            />

            <TextField
              label="End date (optional)"
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              InputLabelProps={{ shrink: true }}
              fullWidth
            />

            {createMut.isError && (
              <Typography color="error" variant="body2">
                {(createMut.error as Error).message}
              </Typography>
            )}
          </Stack>
        </DialogContent>

        <DialogActions>
          <Button onClick={() => setOpen(false)} disabled={createMut.isPending}>
            Cancel
          </Button>
          <Button
            variant="contained"
            disabled={createMut.isPending || !name.trim()}
            onClick={() =>
              createMut.mutate({
                name: name.trim(),
                channel,
                budget: Number(budget || "0"),
                startDate: new Date(startDate).toISOString(),
                endDate: endDate ? new Date(endDate).toISOString() : undefined,
              })
            }
          >
            {createMut.isPending ? "Creating..." : "Create"}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
