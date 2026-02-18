import * as React from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Box,
  Paper,
  Typography,
  TextField,
  List,
  ListItem,
  ListItemText,
  CircularProgress,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Stack,
  Chip,
} from "@mui/material";

type Contact = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  tags: string[];
  lifecycle: "lead" | "customer" | "inactive";
};

type ContactsResponse = {
  items: Contact[];
  page: number;
  pageSize: number;
  total: number;
};

type CreateContactInput = {
  firstName: string;
  lastName: string;
  email: string;
  tags: string[];
  lifecycle: "lead" | "customer" | "inactive";
};

async function fetchContacts(search: string): Promise<ContactsResponse> {
  const qs = new URLSearchParams();
  if (search.trim()) qs.set("search", search.trim());
  qs.set("page", "1");
  qs.set("pageSize", "20");

  const res = await fetch(`/api/contacts?${qs.toString()}`);
  if (!res.ok) throw new Error("Failed to load contacts");
  return res.json();
}

async function createContact(payload: CreateContactInput) {
  const res = await fetch("/api/contacts", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || "Failed to create contact");
  }

  return res.json();
}

async function resetDemo() {
  const res = await fetch("/api/demo/reset", { method: "POST" });
  if (!res.ok) throw new Error("Failed to reset demo data");
  return res.json();
}

export default function ContactsPage() {
  const qc = useQueryClient();

  // Search
  const [q, setQ] = React.useState("");

  // Create dialog state
  const [open, setOpen] = React.useState(false);
  const [firstName, setFirstName] = React.useState("");
  const [lastName, setLastName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [tagsText, setTagsText] = React.useState("");
  const [lifecycle, setLifecycle] = React.useState<
    "lead" | "customer" | "inactive"
  >("lead");

  const contactsQ = useQuery({
    queryKey: ["contacts", q],
    queryFn: () => fetchContacts(q),
  });

  const createMutation = useMutation({
    mutationFn: createContact,
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ["contacts"] });
      setFirstName("");
      setLastName("");
      setEmail("");
      setTagsText("");
      setLifecycle("lead");
      setOpen(false);
    },
  });

  const resetMutation = useMutation({
    mutationFn: resetDemo,
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ["contacts"] });
      setQ("");
    },
  });

  const canSubmit =
    !!firstName.trim() &&
    !!lastName.trim() &&
    !!email.trim() &&
    !createMutation.isPending;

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
          Contacts
        </Typography>

        <Box sx={{ display: "flex", gap: 1 }}>
          <Button
            variant="outlined"
            onClick={() => resetMutation.mutate()}
            disabled={resetMutation.isPending || createMutation.isPending}
          >
            {resetMutation.isPending ? "Resetting..." : "Reset demo data"}
          </Button>

          <Button
            variant="contained"
            onClick={() => setOpen(true)}
            disabled={resetMutation.isPending}
          >
            Create Contact
          </Button>
        </Box>
      </Box>

      <Paper sx={{ p: 2, display: "grid", gap: 2 }}>
        <TextField
          label="Search contacts"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="name, email, tag, lifecycle…"
          fullWidth
        />

        {resetMutation.isError && (
          <Typography color="error" variant="body2">
            {(resetMutation.error as Error).message}
          </Typography>
        )}

        {contactsQ.isLoading && (
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, p: 1 }}>
            <CircularProgress size={18} />
            <Typography variant="body2">Loading contacts…</Typography>
          </Box>
        )}

        {contactsQ.isError && (
          <Typography variant="body2" color="error">
            {(contactsQ.error as Error).message}
          </Typography>
        )}

        {!contactsQ.isLoading && !contactsQ.isError && (
          <List dense>
            {contactsQ.data?.items.map((c) => (
              <ListItem key={c.id} divider>
                <ListItemText
                  primary={
                    <a
                      href={`/contacts/${c.id}`}
                      style={{ textDecoration: "none" }}
                    >
                      {c.firstName} {c.lastName} ({c.lifecycle})
                    </a>
                  }
                  secondary={`${c.email} • ${c.tags.join(", ")}`}
                />
              </ListItem>
            ))}

            {(contactsQ.data?.items?.length ?? 0) === 0 && (
              <Typography variant="body2" sx={{ p: 1.5, opacity: 0.7 }}>
                No results.
              </Typography>
            )}
          </List>
        )}
      </Paper>

      {/* Create Contact Dialog */}
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>Create Contact</DialogTitle>

        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField
              label="First name"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              fullWidth
            />
            <TextField
              label="Last name"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              fullWidth
            />
            <TextField
              label="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              fullWidth
            />

            <TextField
              label="Lifecycle"
              value={lifecycle}
              onChange={(e) => {
                const v = e.target.value as any;
                if (v === "lead" || v === "customer" || v === "inactive")
                  setLifecycle(v);
              }}
              helperText="Type: lead, customer, or inactive"
              fullWidth
            />

            <TextField
              label="Tags (comma-separated)"
              value={tagsText}
              onChange={(e) => setTagsText(e.target.value)}
              placeholder="newsletter, lead, vip"
              fullWidth
            />

            {tagsText.trim() && (
              <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
                {tagsText
                  .split(",")
                  .map((t) => t.trim())
                  .filter(Boolean)
                  .map((t) => (
                    <Chip key={t} label={t} size="small" />
                  ))}
              </Box>
            )}

            {createMutation.isError && (
              <Typography color="error" variant="body2">
                {(createMutation.error as Error).message}
              </Typography>
            )}
          </Stack>
        </DialogContent>

        <DialogActions>
          <Button
            onClick={() => setOpen(false)}
            disabled={createMutation.isPending}
          >
            Cancel
          </Button>

          <Button
            variant="contained"
            onClick={() => {
              const tags = tagsText
                .split(",")
                .map((t) => t.trim())
                .filter(Boolean);

              createMutation.mutate({
                firstName: firstName.trim(),
                lastName: lastName.trim(),
                email: email.trim(),
                tags,
                lifecycle,
              });
            }}
            disabled={!canSubmit}
          >
            {createMutation.isPending ? "Creating..." : "Create"}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
