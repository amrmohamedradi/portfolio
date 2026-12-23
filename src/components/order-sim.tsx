"use client";

import { useEffect, useReducer, useRef } from "react";

/*
  A small simulation of OrderFlow, following the real sequence:
  save the order with its message, publish it, reserve stock, send the
  email, confirm. Without stock the order is cancelled.
*/
const STEPS = ["Saved", "Published", "Stock reserved", "Email sent", "Confirmed"];
const LAST = STEPS.length - 1;

type Order = { id: number; step: number; cancelled: boolean };
type State = { orders: Order[]; next: number; stock: number; brokerUp: boolean; note: string };
type Action = "place" | "repeat" | "broker" | "restock" | "tick";

const start: State = {
  orders: [],
  next: 1,
  stock: 3,
  brokerUp: true,
  note: "Place an order, then try stopping RabbitMQ.",
};

const isOpen = (order: Order) => !order.cancelled && order.step < LAST;

function reduce(state: State, action: Action): State {
  switch (action) {
    case "place": {
      const order = { id: state.next, step: 0, cancelled: false };
      return {
        ...state,
        next: state.next + 1,
        orders: [order, ...state.orders].slice(0, 4),
        note: state.brokerUp
          ? `Order ${order.id} and its message were saved together.`
          : `RabbitMQ is down. Order ${order.id} is accepted and waits in the outbox.`,
      };
    }
    case "repeat": {
      const last = state.orders[0];
      if (!last) return { ...state, note: "Place an order first, then send it again." };
      return { ...state, note: `Same idempotency key, so the API returned order ${last.id}. Nothing was duplicated.` };
    }
    case "broker":
      return {
        ...state,
        brokerUp: !state.brokerUp,
        note: state.brokerUp
          ? "RabbitMQ stopped. You can still place orders."
          : state.orders.some(isOpen)
            ? "RabbitMQ is back. The waiting orders continue, oldest first."
            : "RabbitMQ is back.",
      };
    case "restock":
      return { ...state, stock: 3, note: "Three items in stock again." };
    case "tick": {
      if (!state.brokerUp) return state;
      let { stock, note } = state;
      let published = false;
      const orders = [...state.orders].reverse().map((order) => {
        if (!isOpen(order)) return order;
        if (order.step === 0) {
          if (published) return order;
          published = true;
        }
        if (order.step === 1) {
          if (stock === 0) {
            note = `Order ${order.id} was cancelled: not enough stock.`;
            return { ...order, cancelled: true };
          }
          stock -= 1;
        }
        if (order.step === LAST - 1) note = `Order ${order.id} is confirmed.`;
        return { ...order, step: order.step + 1 };
      });
      return { ...state, stock, note, orders: orders.reverse() };
    }
  }
}

export function OrderSim() {
  const [state, dispatch] = useReducer(reduce, start);
  const root = useRef<HTMLDivElement>(null);
  const running = state.brokerUp && state.orders.some(isOpen);

  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => dispatch("tick"), 620);
    return () => clearInterval(timer);
  }, [running]);

  // Place two orders the first time the simulation comes into view.
  useEffect(() => {
    if (!root.current) return;
    let second: ReturnType<typeof setTimeout>;
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        seen.disconnect();
        dispatch("place");
        second = setTimeout(() => dispatch("place"), 1100);
      },
      { threshold: 0.6 },
    );
    seen.observe(root.current);
    return () => {
      seen.disconnect();
      clearTimeout(second);
    };
  }, []);

  return (
    <div ref={root} className="card p-5 text-ink sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 font-semibold">
        <p className="flex items-center gap-2.5">
          <span
            className={`size-3 rounded-full transition-colors duration-200 ${state.brokerUp ? "bg-leaf" : "bg-tomato"}`}
          />
          RabbitMQ {state.brokerUp ? "running" : "stopped"}
        </p>
        <p className="tabular-nums">{state.stock === 0 ? "Out of stock" : `${state.stock} in stock`}</p>
      </div>

      <ul className="mt-5 grid h-[13rem] content-start gap-3 overflow-hidden" aria-label="Recent orders">
        {state.orders.map((order) => {
          const waiting = isOpen(order) && !state.brokerUp;
          return (
            <li key={order.id} className="order-row">
              <div className="flex justify-between gap-4 text-[0.9375rem]">
                <span className="font-semibold tabular-nums">Order {order.id}</span>
                <span className="text-muted">
                  {order.cancelled ? "Cancelled" : waiting ? "Waiting in the outbox" : STEPS[order.step]}
                </span>
              </div>
              <div className="order-bar mt-1.5 h-2.5 overflow-hidden rounded-full bg-foam">
                <span
                  className={`block h-full rounded-full ${order.cancelled ? "bg-tomato" : waiting ? "bg-sun" : "bg-blue"}`}
                  style={{ transform: `scaleX(${(order.step + 1) / STEPS.length})` }}
                />
              </div>
            </li>
          );
        })}
      </ul>

      <p role="status" className="mt-4 min-h-[3.2em] text-[0.9375rem]">
        {state.note}
      </p>

      <div className="mt-3 flex flex-wrap gap-2.5">
        <button type="button" onClick={() => dispatch("place")} className="btn btn-main">
          Place order
        </button>
        <button type="button" onClick={() => dispatch("broker")} className="btn btn-tint">
          {state.brokerUp ? "Stop RabbitMQ" : "Start RabbitMQ"}
        </button>
        <button type="button" onClick={() => dispatch("repeat")} className="btn btn-tint">
          Send twice
        </button>
        <button type="button" onClick={() => dispatch("restock")} className="btn btn-tint">
          Restock
        </button>
      </div>
    </div>
  );
}
