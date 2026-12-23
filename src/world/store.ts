import { useSyncExternalStore } from "react";
import { vertexHits, type Slug } from "@/content/site";

/*
  The small state shared by the page and the 3D town.
  The page calls the actions; the town (or a timer, if WebGL is missing)
  moves each order through the same stages the real OrderFlow uses.
*/
export const STAGES = ["Picked up", "Stock reserved", "Email sent", "Confirmed"] as const;
const LAST = STAGES.length - 1;

export type Role = "guest" | "user" | "admin";

/** The button on phones goes through the roles in this order. */
export const NEXT_ROLE: Record<Role, Role> = { guest: "user", user: "admin", admin: "guest" };

export type TownState = {
  /** The 3D town is running. False means the page shows the still picture. */
  live: boolean;
  brokerUp: boolean;
  /** Orders saved in the outbox, waiting for the van. */
  waiting: number;
  /** Where the order on the van is, or -1. */
  stage: number;
  sent: number;
  confirmed: number;
  note: string;
  hit: number;
  role: Role;
  /** null follows the scroll position. */
  night: boolean | null;
  /** It is night in the town right now, by choice or by scrolling. */
  dark: boolean;
};

let state: TownState = {
  live: false,
  brokerUp: true,
  waiting: 0,
  stage: -1,
  sent: 0,
  confirmed: 0,
  note: "Place an order and the van will deliver it.",
  hit: -1,
  role: "guest",
  night: null,
  dark: false,
};

const server = state;
const listeners = new Set<() => void>();

function set(patch: Partial<TownState>) {
  state = { ...state, ...patch };
  listeners.forEach((run) => run());
}

export const town = {
  get: () => state,
  subscribe(run: () => void) {
    listeners.add(run);
    return () => void listeners.delete(run);
  },
  setLive: (live: boolean) => set({ live }),
  setHit: (hit: number) => set({ hit }),
  setRole: (role: Role) => set({ role }),
  setNight: (night: boolean | null) => set({ night }),
  setDark: (dark: boolean) => {
    if (dark !== state.dark) set({ dark });
  },

  placeOrder() {
    if (state.waiting >= 6) {
      set({ note: "The outbox is full. Let the van catch up first." });
      return;
    }
    const sent = state.sent + 1;
    set({
      sent,
      waiting: state.waiting + 1,
      note: state.brokerUp
        ? `Order ${sent} is saved in the outbox. The van is on its way.`
        : `RabbitMQ is down. Order ${sent} is still accepted and waits in the outbox.`,
    });
  },

  /** One tap on a building, or on its button on phones. */
  play(slug: Slug) {
    if (slug === "orderflow") town.placeOrder();
    if (slug === "vertex") set({ hit: (state.hit + 1) % vertexHits.length });
    if (slug === "byway") set({ role: NEXT_ROLE[state.role] });
  },

  toggleBroker() {
    const brokerUp = !state.brokerUp;
    set({
      brokerUp,
      note: brokerUp
        ? state.waiting || state.stage >= 0
          ? "RabbitMQ is back. The waiting orders continue by themselves."
          : "RabbitMQ is back."
        : "RabbitMQ stopped, so the van is stuck. You can still place orders.",
    });
  },

  /** Called when the van reaches the next stop. Returns the new stage. */
  advance(): number {
    if (!state.brokerUp) return state.stage;
    if (state.stage < 0) {
      if (state.waiting) set({ waiting: state.waiting - 1, stage: 0 });
    } else if (state.stage >= LAST - 1) {
      const confirmed = state.confirmed + 1;
      set({ stage: -1, confirmed, note: `Order ${confirmed} is confirmed.` });
      return LAST;
    } else {
      set({ stage: state.stage + 1 });
    }
    return state.stage;
  },
};

export const useTown = () => useSyncExternalStore(town.subscribe, town.get, () => server);
