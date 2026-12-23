"use client";

import { useId } from "react";
import { bywayRules, vertexHits } from "@/content/site";
import { STAGES, town, useTown, type Role } from "@/world/store";

/** Sends orders to the van and stops its message broker. */
export function OrderControls() {
  const { brokerUp, waiting, stage, note } = useTown();

  return (
    <div className="mt-6">
      <div className="flex flex-wrap gap-2.5">
        <button type="button" onClick={town.placeOrder} className="btn btn-main">
          Place an order
        </button>
        <button type="button" onClick={town.toggleBroker} aria-pressed={!brokerUp} className="btn btn-tint">
          {brokerUp ? "Stop RabbitMQ" : "Start RabbitMQ"}
        </button>
      </div>
      <p role="status" className="mt-5 min-h-[3.2em]">
        {note}
      </p>
      <ol className="mt-2 grid grid-cols-5 gap-1.5 text-[0.8125rem] leading-tight font-semibold" aria-label="Progress of the current order">
        <Step on={waiting > 0} colour="bg-sun">
          Outbox{waiting ? `: ${waiting}` : ""}
        </Step>
        {STAGES.map((name, i) => (
          <Step key={name} on={stage >= i} colour="bg-tomato">
            {name}
          </Step>
        ))}
      </ol>
    </div>
  );
}

function Step({ on, colour, children }: { on: boolean; colour: string; children: React.ReactNode }) {
  return (
    <li>
      <span className="mb-1.5 block h-2.5 overflow-hidden rounded-full bg-foam">
        <span className={`block h-full origin-left rounded-full transition-transform duration-300 ease-out ${colour} ${on ? "" : "scale-x-0"}`} />
      </span>
      {children}
    </li>
  );
}

/** Real results from the live search. They also play on the cinema screen. */
export function SearchControls() {
  const id = useId();
  const { hit } = useTown();
  const result = vertexHits[hit];

  return (
    <div className="mt-6">
      <p className="font-semibold" id={id}>
        Ask about
      </p>
      <div role="group" aria-labelledby={id} className="mt-2.5 flex flex-wrap gap-2.5">
        {vertexHits.map((item, i) => (
          <button key={item.query} type="button" aria-pressed={hit === i} onClick={() => town.setHit(hit === i ? -1 : i)} className="btn btn-tint px-4!">
            {item.query}
          </button>
        ))}
      </div>
      <p role="status" className="mt-5 min-h-[4.8em]">
        {result ? (
          <>
            Opens at <strong>{result.time}</strong> in “{result.title}”, from {result.course}.
          </>
        ) : (
          "Pick a topic and watch the cinema screen."
        )}
      </p>
    </div>
  );
}

const ROLES: { id: Role; label: string }[] = [
  { id: "guest", label: "Guest" },
  { id: "user", label: "Learner" },
  { id: "admin", label: "Admin" },
];
const STALLS = ["bg-tomato", "bg-sun", "bg-blue", "bg-pink", "bg-leaf"];

/** The five stalls are five rules on the Byway API. */
export function RoleControls() {
  const id = useId();
  const { role } = useTown();

  return (
    <div className="mt-6">
      <p className="font-semibold" id={id}>
        Visit the market as
      </p>
      <div role="group" aria-labelledby={id} className="mt-2.5 flex flex-wrap gap-2.5">
        {ROLES.map((item) => (
          <button key={item.id} type="button" aria-pressed={role === item.id} onClick={() => town.setRole(item.id)} className="btn btn-tint">
            {item.label}
          </button>
        ))}
      </div>
      <ul className="mt-5 grid gap-1.5">
        {bywayRules.map((rule, i) => (
          <li key={rule.route} className="flex items-center gap-3">
            <span className={`size-4 shrink-0 rounded-md ${STALLS[i]}`} />
            <span className="flex-1">{rule.action}</span>
            <span className={`font-bold ${rule[role] ? "text-leaf" : "text-muted"}`}>{rule[role] ? "Open" : "Closed"}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
