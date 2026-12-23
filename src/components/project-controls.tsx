"use client";

import { bywayRules, vertexHits } from "@/content/site";
import { STAGES, town, useTown, type Role } from "@/world/store";

/*
  Each control has two layouts: roomy (desktop) and compact (phones), where it
  stays short so the building above it can be seen.
*/
const STATUS = "compact:mt-0.5 compact:min-h-[2.7em] compact:text-[0.9375rem] compact:leading-[1.35]";
const BUTTON = "compact:min-h-11 compact:px-2 compact:text-[0.9375rem] compact:whitespace-nowrap max-[359px]:text-sm";
const SHORT_STAGES = ["Picked", "Stock", "Email", "Done"];

/** Sends orders to the van and stops its message broker. */
export function OrderControls({ short }: { short: string }) {
  const { brokerUp, waiting, stage, sent, note } = useTown();
  const fresh = sent === 0 && brokerUp;

  return (
    <div className="flex flex-col roomy:mt-6">
      <div className="flex flex-wrap gap-2.5 compact:order-last compact:mt-3 compact:flex-nowrap compact:gap-2">
        <button type="button" onClick={town.placeOrder} className={`btn btn-main compact:flex-1 ${BUTTON}`}>
          Place an order
        </button>
        <button type="button" onClick={town.toggleBroker} aria-pressed={!brokerUp} className={`btn btn-tint compact:flex-1 ${BUTTON}`}>
          {brokerUp ? "Stop RabbitMQ" : "Start RabbitMQ"}
        </button>
      </div>
      <p role="status" className={`roomy:mt-5 roomy:min-h-[3.2em] ${STATUS}`}>
        {fresh && <span className="roomy:hidden">{short}</span>}
        <span className={fresh ? "compact:hidden" : ""}>{note}</span>
      </p>
      <ol className="mt-2 grid grid-cols-5 gap-1.5 text-[0.8125rem] leading-tight font-semibold compact:text-xs" aria-label="Progress of the current order">
        <Bar on={waiting > 0} colour="bg-sun">
          Outbox{waiting ? `: ${waiting}` : ""}
        </Bar>
        {STAGES.map((name, i) => (
          <Bar key={name} on={stage >= i} colour="bg-tomato">
            <span className="compact:hidden">{name}</span>
            <span className="roomy:hidden">{SHORT_STAGES[i]}</span>
          </Bar>
        ))}
      </ol>
    </div>
  );
}

function Bar({ on, colour, children }: { on: boolean; colour: string; children: React.ReactNode }) {
  return (
    <li>
      <span className="mb-1.5 block h-2.5 overflow-hidden rounded-full bg-foam compact:mb-1 compact:h-2">
        <span className={`block h-full origin-left rounded-full transition-transform duration-300 ease-out ${colour} ${on ? "" : "scale-x-0"}`} />
      </span>
      {children}
    </li>
  );
}

/** Real results from the live search. They also play on the cinema screen. */
export function SearchControls({ short }: { short: string }) {
  const { hit } = useTown();
  const result = vertexHits[hit];

  return (
    <div className="flex flex-col roomy:mt-6">
      <p className="font-semibold compact:sr-only" id="ask">
        Ask about
      </p>
      <div role="group" aria-labelledby="ask" className="flex flex-wrap gap-2.5 compact:order-last compact:mt-2 compact:grid compact:grid-cols-2 compact:gap-2 roomy:mt-2.5">
        {vertexHits.map((item, i) => (
          <button key={item.query} type="button" aria-pressed={hit === i} onClick={() => town.setHit(hit === i ? -1 : i)} className={`btn btn-tint roomy:px-4 ${BUTTON}`}>
            {item.query}
          </button>
        ))}
      </div>
      <p role="status" className={`roomy:mt-5 roomy:min-h-[4.8em] ${STATUS}`}>
        {result ? (
          <>
            Opens at <strong>{result.time}</strong> in “{result.title}”<span className="compact:hidden">, from {result.course}</span>.
          </>
        ) : (
          <>
            <span className="roomy:hidden">{short}</span>
            <span className="compact:hidden">Pick a topic and watch the cinema screen.</span>
          </>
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
export function RoleControls({ short }: { short: string }) {
  const { role } = useTown();
  const state = (open: boolean) => <span className={`font-bold ${open ? "text-leaf" : "text-muted"}`}>{open ? "Open" : "Closed"}</span>;

  return (
    <div className="flex flex-col roomy:mt-6">
      <p className="text-[0.9375rem] leading-[1.35] roomy:hidden">{short}</p>
      <p className="font-semibold compact:sr-only" id="visit">
        Visit the market as
      </p>
      <div role="group" aria-labelledby="visit" className="flex flex-wrap gap-2.5 compact:order-last compact:mt-3 compact:flex-nowrap compact:gap-2 roomy:mt-2.5">
        {ROLES.map((item) => (
          <button key={item.id} type="button" aria-pressed={role === item.id} onClick={() => town.setRole(item.id)} className={`btn btn-tint compact:flex-1 ${BUTTON}`}>
            {item.label}
          </button>
        ))}
      </div>
      <ul className="mt-5 grid gap-1.5 compact:hidden">
        {bywayRules.map((rule, i) => (
          <li key={rule.route} className="flex items-center gap-3">
            <span className={`size-4 shrink-0 rounded-md ${STALLS[i]}`} />
            <span className="flex-1">{rule.action}</span>
            {state(rule[role])}
          </li>
        ))}
      </ul>
      <ul className="mt-2.5 grid grid-cols-5 gap-1.5 text-xs leading-tight font-semibold roomy:hidden">
        {bywayRules.map((rule, i) => (
          <Bar key={rule.route} on={rule[role]} colour={STALLS[i]}>
            <span className="block">{rule.short}</span>
            {state(rule[role])}
          </Bar>
        ))}
      </ul>
    </div>
  );
}
