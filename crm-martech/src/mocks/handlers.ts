import { http, HttpResponse, delay } from "msw";
import { db, type Contact, type EventItem, type Deal, type DealStage, type Campaign, type CampaignChannel } from "./db";




function contains(hay: string, needle: string) {
    return hay.toLowerCase().includes(needle.toLowerCase());
}

export const handlers = [
    // GET /api/contacts?search=&page=&pageSize=
    http.get("/api/contacts", async ({ request }) => {
        await delay(250); // realism

        const url = new URL(request.url);
        const search = (url.searchParams.get("search") ?? "").trim();
        const page = Number(url.searchParams.get("page") ?? "1");
        const pageSize = Number(url.searchParams.get("pageSize") ?? "10");

        const { contacts } = db.get();

        const filtered = !search
            ? contacts
            : contacts.filter((c) => {
                const hay = `${c.firstName} ${c.lastName} ${c.email} ${c.tags.join(" ")} ${c.lifecycle}`;
                return contains(hay, search);
            });

        const total = filtered.length;
        const safePage = Number.isFinite(page) && page > 0 ? page : 1;
        const safeSize = Number.isFinite(pageSize) && pageSize > 0 ? pageSize : 10;

        const start = (safePage - 1) * safeSize;
        const items = filtered.slice(start, start + safeSize);

        return HttpResponse.json({
            items,
            page: safePage,
            pageSize: safeSize,
            total,
        });
    }),

    http.get("/api/contacts/:id", async ({ params }) => {
        await delay(200);
        const id = String(params.id);
        const { contacts } = db.get();
        const contact = contacts.find((c) => c.id === id);

        if (!contact) {
            return HttpResponse.json({ message: "Not found" }, { status: 404 });
        }
        return HttpResponse.json(contact);
    }),

    http.get("/api/contacts/:id/events", async ({ params }) => {
        await delay(200);
        const id = String(params.id);

        const { events } = db.get();
        const items = events
            .filter((e) => e.contactId === id)
            .sort((a, b) => (a.occurredAt < b.occurredAt ? 1 : -1));

        return HttpResponse.json({ items });
    }),


    // POST /api/contacts
    http.post("/api/contacts", async ({ request }) => {
        await delay(300);

        const body = (await request.json()) as Partial<Contact>;
        if (!body.firstName || !body.lastName || !body.email) {
            return HttpResponse.json(
                { message: "firstName, lastName, and email are required" },
                { status: 400 },
            );
        }

        const t = new Date().toISOString();
        const newContact: Contact = {
            id: `ct_${Math.random().toString(16).slice(2, 8)}`,
            firstName: body.firstName,
            lastName: body.lastName,
            email: body.email,
            tags: body.tags ?? [],
            lifecycle: body.lifecycle ?? "lead",
            createdAt: t,
            updatedAt: t,
        };

        const current = db.get();
        db.set({ ...current, contacts: [newContact, ...current.contacts] });

        return HttpResponse.json(newContact, { status: 201 });
    }),

    // POST /api/demo/reset (demo control)
    http.post("/api/demo/reset", async () => {
        await delay(150);
        db.reset();
        return HttpResponse.json({ ok: true });
    }),

    http.get("/api/deals", async () => {
        await delay(250);
        const { deals } = db.get();
        return HttpResponse.json({ items: deals });
    }),

    http.patch("/api/deals/:id", async ({ params, request }) => {
        await delay(250);

        const id = String(params.id);
        const body = (await request.json()) as { stage?: string };

        if (!body.stage) {
            return HttpResponse.json({ message: "stage is required" }, { status: 400 });
        }

        const current = db.get();
        const idx = current.deals.findIndex((d) => d.id === id);

        if (idx === -1) {
            return HttpResponse.json({ message: "Not found" }, { status: 404 });
        }

        const deal = current.deals[idx];

        const updated = {
            ...deal,
            stage: body.stage as DealStage,
            updatedAt: new Date().toISOString(),
        };

        const nextDeals = [...current.deals];
        nextDeals[idx] = updated;

        // 🔥 create timeline event
        const event = {
            id: `ev_${Math.random().toString(16).slice(2, 8)}`,
            contactId: deal.contactId,
            type: "deal_update" as const,
            label: `Deal moved to "${body.stage}" — ${deal.title}`,
            occurredAt: new Date().toISOString(),
        };

        db.set({
            ...current,
            deals: nextDeals,
            events: [event, ...current.events],
        });

        return HttpResponse.json(updated);
    }),

    http.get("/api/campaigns", async () => {
        await delay(250);
        const { campaigns } = db.get();
        // newest first
        const items = [...campaigns].sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
        return HttpResponse.json({ items });
    }),

    http.post("/api/campaigns", async ({ request }) => {
        await delay(300);

        const body = (await request.json()) as Partial<Campaign>;

        if (!body.name || !body.channel) {
            return HttpResponse.json({ message: "name and channel are required" }, { status: 400 });
        }

        const channel = body.channel as CampaignChannel;
        if (channel !== "email" && channel !== "ads" && channel !== "social") {
            return HttpResponse.json({ message: "channel must be email, ads, or social" }, { status: 400 });
        }

        const t = new Date().toISOString();
        const newCampaign: Campaign = {
            id: `cp_${Math.random().toString(16).slice(2, 8)}`,
            name: String(body.name).trim(),
            channel,
            budget: Number(body.budget ?? 0),
            startDate: body.startDate ?? t,
            endDate: body.endDate,
            createdAt: t,
            updatedAt: t,
        };

        const current = db.get();
        db.set({ ...current, campaigns: [newCampaign, ...current.campaigns] });

        return HttpResponse.json(newCampaign, { status: 201 });
    }),

    http.post("/api/events/simulate", async ({ request }) => {
        await delay(250);

        const body = (await request.json()) as {
            contactId?: string;
            campaignId?: string;
            types?: Array<"email_open" | "link_click" | "form_submit">;
        };

        if (!body.contactId || !body.campaignId) {
            return HttpResponse.json(
                { message: "contactId and campaignId are required" },
                { status: 400 }
            );
        }

        const types = body.types?.length ? body.types : ["email_open", "link_click"];

        const current = db.get();
        const now = Date.now();

        const newEvents: EventItem[] = types.map((t, i) => ({
            id: `ev_${Math.random().toString(16).slice(2, 8)}`,
            contactId: body.contactId!,
            campaignId: body.campaignId!,
            type: t as "email_open" | "link_click" | "form_submit",
            label:
                t === "email_open"
                    ? "Opened: Campaign email"
                    : t === "link_click"
                        ? "Clicked: Campaign link"
                        : "Submitted: Campaign form",
            occurredAt: new Date(now - i * 1000 * 60 * 5).toISOString(),
        }));

        db.set({
            ...current,
            events: [...newEvents, ...current.events],
        });

        return HttpResponse.json({ items: newEvents }, { status: 201 });
    }),


    http.get("/api/attribution", async () => {
        await delay(300);

        const { deals, events, campaigns } = db.get();

        const wonDeals = deals.filter((d) => d.stage === "won");

        // revenueByCampaignId
        const revenue = new Map<string, number>();
        const conversions = new Map<string, number>();

        for (const deal of wonDeals) {
            const contactEvents = events
                .filter((e) => e.contactId === deal.contactId && e.campaignId)
                .sort((a, b) => (a.occurredAt < b.occurredAt ? 1 : -1));

            const lastTouch = contactEvents[0];
            if (!lastTouch?.campaignId) continue;

            revenue.set(lastTouch.campaignId, (revenue.get(lastTouch.campaignId) ?? 0) + deal.amount);
            conversions.set(lastTouch.campaignId, (conversions.get(lastTouch.campaignId) ?? 0) + 1);
        }

        const items = campaigns.map((c) => ({
            campaignId: c.id,
            name: c.name,
            channel: c.channel,
            budget: c.budget,
            revenue: revenue.get(c.id) ?? 0,
            conversions: conversions.get(c.id) ?? 0,
            roi: c.budget > 0 ? (revenue.get(c.id) ?? 0) / c.budget : null,
        }));

        // sort by revenue desc
        items.sort((a, b) => b.revenue - a.revenue);

        return HttpResponse.json({ items });
    }),




];
