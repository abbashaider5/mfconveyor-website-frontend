"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, CircleCheck, X } from "lucide-react";
import QuoteForm, { currentCopy } from "./QuoteForm";
import { site } from "@/config/site";
import "./quote.css";

export default function QuotePopup({
  productName,
  onClose,
}: {
  productName: string;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [copy] = useState(currentCopy);
  const [sent, setSent] = useState(false);
  useEffect(() => {
    dialog.current?.showModal();
  }, []);
  useEffect(() => {
    if (!sent) return;
    const timer = window.setTimeout(() => dialog.current?.close(), 2000);
    return () => window.clearTimeout(timer);
  }, [sent]);

  return (
    <dialog
      ref={dialog}
      className="quotePopup"
      aria-labelledby="quoteTitle"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) event.currentTarget.close();
      }}
    >
      <div className="quoteCard">
        <div className="quoteBrand">
          <span className="logo">
            <Image
              src={site.logo}
              alt={site.name}
              width={2172}
              height={724}
              unoptimized
            />
          </span>
          <button
            type="button"
            className="close"
            aria-label={copy.close}
            onClick={() => dialog.current?.close()}
          >
            <X size={20} />
          </button>
        </div>
        {sent ? (
          <div className="quoteThanks" role="status">
            <CircleCheck size={54} aria-hidden="true" />
            <h2 id="quoteTitle">{copy.title}</h2>
            <p>{copy.thanks}</p>
          </div>
        ) : (
          <>
            <h2 id="quoteTitle">{copy.title}</h2>
            <p>{productName || copy.invite}</p>
            <QuoteForm
              copy={copy}
              productName={productName}
              onSuccess={() => setSent(true)}
            />
          </>
        )}
      </div>
    </dialog>
  );
}
