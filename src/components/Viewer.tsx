"use client";
import { useState } from "react";
import { LazyMotion, domAnimation, m, useReducedMotion } from "framer-motion";
import { type Product, photo } from "@/config/range";
export function Viewer({ product }: { product: Product }) {
  const [view, set] = useState(1);
  const reduce = useReducedMotion();
  return (
    <div className="viewer">
      <LazyMotion features={domAnimation}>
        <m.img
          initial={false}
          key={view}
          animate={{ opacity: 1 }}
          transition={{ duration: reduce ? 0 : 0.15 }}
          src={photo(product, view)}
          alt={product.name + " concept view " + view}
          width="840"
          height="560"
        />
        <div>
          {[1, 2, 3].map((i) => (
            <m.button
              type="button"
              whileHover={reduce ? {} : { y: -3 }}
              key={i}
              aria-pressed={i === view}
              onClick={() => set(i)}
            >
              <img
                width="112"
                height="75"
                src={photo(product, i)}
                alt={["Three-quarter view", "Side view", "Top view"][i - 1]}
              />
            </m.button>
          ))}
        </div>
      </LazyMotion>
      <small>Concept views · Final configuration varies by application</small>
    </div>
  );
}
