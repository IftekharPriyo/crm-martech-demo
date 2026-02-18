import * as React from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Box,
  Paper,
  Typography,
  Chip,
  Divider,
  CircularProgress,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from "@mui/material";

type Contact = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  tags: string[];
  lifecycle: "lead" | "customer" | "inactive";
  createdAt: string;
  updatedAt: string;
};

type EventItem = {
  id: string;
  contactId: string;
  campaignId?: string;
  type: "email_open" | "link_click" | "form_submit" | "note" | "deal_update";
  label: string;
  occurredAt: string;
};

type Campaign = {
  id: string;
  name: string;
  channel: "email" | "ads" | "social";
};

async function fetchCampaigns(): Promise<{ items: Campaign[] }> {
  const res = await fetch("/api/campaigns");
  if (!res.ok) throw new Error("Failed to load campaigns");
  return res.json();
}

async function simulateEvents(input: {
  contactId: string;
  campaignId: string;
}) {
  const res = await fetch("/api/events/simulate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      ...input,
      types: ["email_open", "link_click", "form_submit"],
    }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || "Failed to simulate events");
  }
  return res.json();
}

async function fetchContact(id: string): Promise<Contact> {
  const res = await fetch(`/api/contacts/${id}`);
  if (!res.ok) throw new Error("Failed to load contact");
  return res.json();
}

async function fetchEvents(id: string): Promise<{ items: EventItem[] }> {
  const res = await fetch(`/api/contacts/${id}/events`);
  if (!res.ok) throw new Error("Failed to load timeline");
  return res.json();
}

function fmt(iso: string) {
  const d = new Date(iso);
  return d.toLocaleString();
}

export default function ContactDetailPage({ id }: { id: string }) {
  const campaignsQ = useQuery({
    queryKey: ["campaigns"],
    queryFn: fetchCampaigns,
  });

  const campaignNameById = React.useMemo(() => {
    const m = new Map<string, string>();
    for (const c of campaignsQ.data?.items ?? []) {
      m.set(c.id, c.name);
    }
    return m;
  }, [campaignsQ.data]);

  const [campaignId, setCampaignId] = React.useState<string>("");
  const [simErr, setSimErr] = React.useState<string>("");

  React.useEffect(() => {
    // auto-select first campaign once loaded
    if (!campaignId && campaignsQ.data?.items?.length) {
      setCampaignId(campaignsQ.data.items[0].id);
    }
  }, [campaignId, campaignsQ.data]);

  const contactQ = useQuery({
    queryKey: ["contact", id],
    queryFn: () => fetchContact(id),
  });

  const eventsQ = useQuery({
    queryKey: ["contact-events", id],
    queryFn: () => fetchEvents(id),
  });

  if (contactQ.isLoading) {
    return (
      <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
        <CircularProgress size={18} />
        <Typography variant="body2">Loading contact…</Typography>
      </Box>
    );
  }

  if (contactQ.isError) {
    return (
      <Typography color="error" variant="body2">
        {(contactQ.error as Error).message}
      </Typography>
    );
  }

  const c = contactQ.data!;

  return (
    <Box sx={{ display: "grid", gap: 2 }}>
      <Button
        variant="outlined"
        onClick={async () => {
          await simulateEvents({ contactId: id, campaignId: "cp_001" });
          // refresh timeline
          await eventsQ.refetch();
        }}
      >
        Simulate campaign events (cp_001)
      </Button>

      <Box>
        <Typography variant="h5" fontWeight={700}>
          {c.firstName} {c.lastName}
        </Typography>
        <Typography variant="body2" sx={{ opacity: 0.8 }}>
          {c.email} • {c.lifecycle}
        </Typography>
      </Box>

      <Paper sx={{ p: 2, display: "grid", gap: 1.5 }}>
        <Typography fontWeight={700}>Tags</Typography>
        <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
          {c.tags.map((t) => (
            <Chip key={t} label={t} size="small" />
          ))}
          {c.tags.length === 0 && (
            <Typography variant="body2" sx={{ opacity: 0.7 }}>
              No tags.
            </Typography>
          )}
        </Box>
        <Paper sx={{ p: 2, display: "grid", gap: 1.5 }}>
          <Typography fontWeight={700}>Demo controls</Typography>

          {campaignsQ.isLoading && (
            <Typography variant="body2" sx={{ opacity: 0.7 }}>
              Loading campaigns…
            </Typography>
          )}

          {campaignsQ.isError && (
            <Typography color="error" variant="body2">
              {(campaignsQ.error as Error).message}
            </Typography>
          )}

          {!campaignsQ.isLoading && !campaignsQ.isError && (
            <Box
              sx={{
                display: "flex",
                gap: 1.5,
                flexWrap: "wrap",
                alignItems: "center",
              }}
            >
              <FormControl size="small" sx={{ minWidth: 260 }}>
                <InputLabel id="campaign-select-label">Campaign</InputLabel>
                <Select
                  labelId="campaign-select-label"
                  label="Campaign"
                  value={campaignId}
                  onChange={(e) => setCampaignId(String(e.target.value))}
                >
                  {campaignsQ.data?.items.map((c) => (
                    <MenuItem key={c.id} value={c.id}>
                      {c.name} ({c.channel})
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              <Button
                variant="outlined"
                disabled={!campaignId}
                onClick={async () => {
                  try {
                    setSimErr("");
                    await simulateEvents({ contactId: id, campaignId });
                    await eventsQ.refetch();
                  } catch (e) {
                    setSimErr((e as Error).message);
                  }
                }}
              >
                Simulate marketing events
              </Button>

              <Button
                variant="text"
                onClick={() => (window.location.href = "/attribution")}
              >
                View attribution →
              </Button>
            </Box>
          )}

          {!!simErr && (
            <Typography color="error" variant="body2">
              {simErr}
            </Typography>
          )}
        </Paper>

        <Divider sx={{ my: 1 }} />

        <Typography fontWeight={700}>Activity timeline</Typography>

        {eventsQ.isLoading && (
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
            <CircularProgress size={16} />
            <Typography variant="body2">Loading timeline…</Typography>
          </Box>
        )}

        {eventsQ.isError && (
          <Typography color="error" variant="body2">
            {(eventsQ.error as Error).message}
          </Typography>
        )}

        {!eventsQ.isLoading && !eventsQ.isError && (
          <Box sx={{ display: "grid", gap: 1 }}>
            {eventsQ.data?.items.map((e) => (
              <Paper key={e.id} variant="outlined" sx={{ p: 1.25 }}>
                <Typography variant="body2" fontWeight={600}>
                  {e.type.replaceAll("_", " ")} — {e.label}
                </Typography>

                <Box
                  sx={{
                    display: "flex",
                    gap: 1,
                    flexWrap: "wrap",
                    alignItems: "center",
                    mt: 0.5,
                  }}
                >
                  <Typography variant="caption" sx={{ opacity: 0.7 }}>
                    {fmt(e.occurredAt)}
                  </Typography>

                  {e.campaignId && (
                    <Chip
                      size="small"
                      label={`Campaign: ${campaignNameById.get(e.campaignId) ?? e.campaignId}`}
                      sx={{ fontWeight: 600 }}
                    />
                  )}
                </Box>
              </Paper>
            ))}
            {(eventsQ.data?.items.length ?? 0) === 0 && (
              <Typography variant="body2" sx={{ opacity: 0.7 }}>
                No activity yet.
              </Typography>
            )}
          </Box>
        )}
      </Paper>
    </Box>
  );
}
