export type Contact = {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    tags: string[];
    lifecycle: "lead" | "customer" | "inactive";
    createdAt: string;
    updatedAt: string;
};

export type EventItem = {
    id: string;
    contactId: string;
    campaignId?: string;
    type: "email_open" | "link_click" | "form_submit" | "note" | "deal_update";
    label: string;
    occurredAt: string;
};



export type DealStage = "new" | "qualified" | "proposal" | "won" | "lost";

export type Deal = {
    id: string;
    title: string;
    amount: number;
    stage: DealStage;
    contactId: string;
    company?: string;
    createdAt: string;
    updatedAt: string;
};

export type CampaignChannel = "email" | "ads" | "social";

export type Campaign = {
    id: string;
    name: string;
    channel: CampaignChannel;
    budget: number;
    startDate: string; // ISO
    endDate?: string;  // ISO (optional)
    createdAt: string;
    updatedAt: string;
};





type DB = {
    contacts: Contact[];
    events: EventItem[];
    deals: Deal[];
    campaigns: Campaign[];
};


const STORAGE_KEY = "crm_demo_db_v1";

function nowISO() {
    return new Date().toISOString();
}

function seed(): DB {
    const t = nowISO();
    return {
        contacts: [
            {
                id: "ct_001",
                firstName: "Arafat",
                lastName: "Hossain",
                email: "arafat@example.com",
                tags: ["newsletter", "lead"],
                lifecycle: "lead",
                createdAt: t,
                updatedAt: t,
            },
            {
                id: "ct_002",
                firstName: "Nusrat",
                lastName: "Jahan",
                email: "nusrat@example.com",
                tags: ["customer"],
                lifecycle: "customer",
                createdAt: t,
                updatedAt: t,
            },
            {
                id: "ct_003",
                firstName: "Rafi",
                lastName: "Hasan",
                email: "rafi@example.com",
                tags: ["lead"],
                lifecycle: "lead",
                createdAt: t,
                updatedAt: t,
            },
        ],
        events: [
            {
                id: "ev_001",
                contactId: "ct_001",
                campaignId: "cp_001",
                type: "email_open",
                label: "Opened: Welcome email",
                occurredAt: new Date(Date.now() - 1000 * 60 * 60 * 20).toISOString(),
            },
            {
                id: "ev_002",
                contactId: "ct_002",
                campaignId: "cp_002",
                type: "link_click",
                label: "Clicked: Pricing page",
                occurredAt: new Date(Date.now() - 1000 * 60 * 60 * 18).toISOString(),
            },
            {
                id: "ev_003",
                contactId: "ct_003",
                campaignId: "cp_003",
                type: "form_submit",
                label: "Submitted: Demo request form",
                occurredAt: new Date(Date.now() - 1000 * 60 * 60 * 16).toISOString(),
            },
            {
                id: "ev_004",
                contactId: "ct_002",
                type: "note",
                label: "Note: Followed up via WhatsApp",
                occurredAt: new Date(Date.now() - 1000 * 60 * 60 * 10).toISOString(),
            },
        ],
        deals: [
            {
                id: "dl_001",
                title: "Starter Plan - Arafat",
                amount: 120,
                stage: "new",
                contactId: "ct_001",
                company: "Arafat Traders",
                createdAt: t,
                updatedAt: t,
            },
            {
                id: "dl_002",
                title: "Pro Plan - Nusrat",
                amount: 450,
                stage: "proposal",
                contactId: "ct_002",
                company: "Nusrat & Co",
                createdAt: t,
                updatedAt: t,
            },
            {
                id: "dl_003",
                title: "Upgrade - Rafi",
                amount: 250,
                stage: "qualified",
                contactId: "ct_003",
                company: "Rafi Studio",
                createdAt: t,
                updatedAt: t,
            },
        ],
        campaigns: [
            {
                id: "cp_001",
                name: "Welcome Email Drip",
                channel: "email",
                budget: 40,
                startDate: new Date(Date.now() - 1000 * 60 * 60 * 24 * 7).toISOString(),
                endDate: new Date(Date.now() + 1000 * 60 * 60 * 24 * 7).toISOString(),
                createdAt: t,
                updatedAt: t,
            },
            {
                id: "cp_002",
                name: "Facebook Retargeting",
                channel: "ads",
                budget: 200,
                startDate: new Date(Date.now() - 1000 * 60 * 60 * 24 * 14).toISOString(),
                endDate: new Date(Date.now() + 1000 * 60 * 60 * 24 * 14).toISOString(),
                createdAt: t,
                updatedAt: t,
            },
            {
                id: "cp_003",
                name: "Product Launch Posts",
                channel: "social",
                budget: 0,
                startDate: new Date(Date.now() - 1000 * 60 * 60 * 24 * 3).toISOString(),
                createdAt: t,
                updatedAt: t,
            },
        ],


    };
}


function load(): DB {
    const seeded = seed();

    // If we're not in the browser, just return seed data
    if (typeof localStorage === "undefined") return seeded;

    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return seeded;

    try {
        const parsed = JSON.parse(raw) as Partial<DB>;

        // Merge older saved schemas with the latest schema
        // so newly added fields (events/deals/campaigns) are not missing.
        return {
            contacts: parsed.contacts ?? seeded.contacts,
            events: (parsed as any).events ?? seeded.events,
            deals: (parsed as any).deals ?? seeded.deals,
            campaigns: (parsed as any).campaigns ?? seeded.campaigns,
        };
    } catch {
        return seeded;
    }
}


function save(db: DB) {
    if (typeof localStorage === "undefined") return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
}

let dbCache: DB | null = null;

export const db = {
    get(): DB {
        if (!dbCache) dbCache = load();
        return dbCache;
    },
    set(next: DB) {
        dbCache = next;
        save(next);
    },
    reset() {
        const s = seed();
        dbCache = s;
        save(s);
    },
};
