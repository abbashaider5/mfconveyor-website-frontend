"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowRight, CircleCheck, X } from "lucide-react";
import { contact, site } from "@/config/site";
import "./quote.css";

type Errors = Partial<
  Record<"name" | "email" | "phone" | "requirements", string>
>;

function readEnquiry(form: HTMLFormElement) {
  const data = new FormData(form);
  const name = String(data.get("name")).trim();
  const email = String(data.get("email")).trim();
  const requirements = String(data.get("requirements")).trim();
  // Accept the local number or a complete +91 number pasted from contacts.
  const phone = String(data.get("phone"))
    .replace(/[\s()-]/g, "")
    .replace(/^(?:\+?91|0)(?=\d{10}$)/, "");
  const errors: Errors = {};
  if (!name) errors.name = "Enter your name.";
  if (
    !email ||
    !form.querySelector<HTMLInputElement>("[type=email]")!.validity.valid ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)
  )
    errors.email = "Enter a valid email address.";
  if (!/^[1-9]\d{9}$/.test(phone))
    errors.phone = "Enter a valid 10-digit phone number.";
  if (!requirements) errors.requirements = "Describe your requirement.";
  return {
    errors,
    enquiry: { name, email, phone: "+91 " + phone, requirements },
  };
}

export default function QuotePopup({
  productName,
  onClose,
}: {
  productName: string;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [errors, setErrors] = useState<Errors | null>(null);
  const [sent, setSent] = useState(false);
  useEffect(() => {
    dialog.current?.showModal();
  }, []);
  useEffect(() => {
    if (!sent) return;
    const timer = window.setTimeout(() => dialog.current?.close(), 2000);
    return () => window.clearTimeout(timer);
  }, [sent]);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const { errors, enquiry } = readEnquiry(form);
    const firstError = Object.keys(errors)[0];
    if (firstError) {
      setErrors(errors);
      form.querySelector<HTMLElement>(`[name="${firstError}"]`)?.focus();
      return;
    }
    const body = [
      "Name: " + enquiry.name,
      "Email: " + enquiry.email,
      "Phone: " + enquiry.phone,
      "Requirements: " + enquiry.requirements,
    ].join("\r\n");
    console.log("Quote enquiry", enquiry);
    setSent(true);
    window.location.href =
      contact.email +
      "?subject=" +
      encodeURIComponent(
        "Quote request" + (productName ? " - " + productName : ""),
      ) +
      "&body=" +
      encodeURIComponent(body);
  }

  function errorProps(field: keyof Errors) {
    return {
      "aria-invalid": !!errors?.[field],
      "aria-describedby": errors?.[field] ? "error-" + field : undefined,
    };
  }
  function errorFor(field: keyof Errors) {
    return (
      errors?.[field] && (
        <small role="alert" id={"error-" + field}>
          {errors[field]}
        </small>
      )
    );
  }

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
              width={2170}
              height={725}
              unoptimized
            />
          </span>
          <button
            type="button"
            className="close"
            aria-label="Close quote"
            onClick={() => dialog.current?.close()}
          >
            <X size={20} />
          </button>
        </div>
        {sent ? (
          <div className="quoteThanks" role="status">
            <CircleCheck size={54} aria-hidden="true" />
            <h2 id="quoteTitle">Thank You!</h2>
            <p>Our team will call you back soon.</p>
          </div>
        ) : (
          <>
            <h2 id="quoteTitle">Get a Quote</h2>
            <p>Tell us your requirement, we will call you back.</p>
            <form
              noValidate
              onSubmit={submit}
              onChange={(event) => {
                if (errors) setErrors(readEnquiry(event.currentTarget).errors);
              }}
            >
              <label>
                Name<span>*</span>
                <input
                  required
                  name="name"
                  type="text"
                  autoComplete="name"
                  placeholder="Your Name"
                  {...errorProps("name")}
                />
                {errorFor("name")}
              </label>
              <label>
                Email<span>*</span>
                <input
                  required
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder="Your Email"
                  {...errorProps("email")}
                />
                {errorFor("email")}
              </label>
              <label>
                Phone<span>*</span>
                <span className="quotePhone">
                  <span>+91</span>
                  <input
                    required
                    name="phone"
                    type="tel"
                    autoComplete="tel-national"
                    placeholder="Your Phone Number"
                    {...errorProps("phone")}
                  />
                </span>
                {errorFor("phone")}
              </label>
              <label>
                Requirements<span>*</span>
                <textarea
                  required
                  name="requirements"
                  rows={3}
                  defaultValue={productName ? "I need: " + productName : ""}
                  placeholder="Describe your requirement - e.g. Belt Conveyor 10 meter for warehouse"
                  {...errorProps("requirements")}
                />
                {errorFor("requirements")}
              </label>
              <button className="btn primary" type="submit">
                Send Enquiry <ArrowRight />
              </button>
            </form>
          </>
        )}
      </div>
    </dialog>
  );
}
