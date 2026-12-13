"use client";

import React, { useState } from "react";
import { CalendarPlus, CheckCircle2, Edit3 } from "lucide-react";
import { ModalSheet } from "./ModalSheet";
import type { GuestRecord, Language, WishNote } from "@/lib/types";
import { COPY } from "@/lib/weddingConfig";
import { downloadIcsFile } from "@/lib/calendar";

interface RsvpModalProps {
  open: boolean;
  onClose: () => void;
  guest: GuestRecord;
  lang: Language;
  onSubmitted: (updated: {
    name: string;
    attendance: "Attending" | "Declined";
    pax: number;
    session: string;
    message: string;
  }) => void;
  onAddWish: (wish: WishNote) => void;
}

export function RsvpModal({
  open,
  onClose,
  guest,
  lang,
  onSubmitted,
  onAddWish,
}: RsvpModalProps) {
  const t = COPY[lang];
  const [overrideGuest, setOverrideGuest] = useState(!guest.isKnownGuest);
  const [name, setName] = useState(guest.name || "");
  const [attendance, setAttendance] = useState<"Attending" | "Declined">(
    guest.rsvpStatus === "Declined" ? "Declined" : "Attending"
  );
  const [pax, setPax] = useState<number>(
    guest.attendingPax || Math.min(1, guest.maxPax || 1)
  );
  const defaultSession =
    guest.invitedSessions === "akad"
      ? "Akad Nikah"
      : guest.invitedSessions === "resepsi"
      ? "Resepsi"
      : "Both";
  const [session, setSession] = useState<string>(
    guest.attendingSession || defaultSession
  );
  const [message, setMessage] = useState<string>(guest.message || "");
  const [isEditing, setIsEditing] = useState<boolean>(!guest.rsvpStatus);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const maxSeats = Math.max(1, guest.maxPax || 2);
  const seatOptions = Array.from({ length: maxSeats }, (_, i) => i + 1);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) {
      setError(lang === "id" ? "Mohon masukkan nama Anda." : "Please enter your name.");
      return;
    }

    setError("");
    setSubmitting(true);

    try {
      const res = await fetch("/api/rsvp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          uuid: overrideGuest ? "" : guest.uuid,
          name: trimmedName,
          attendance,
          attendingPax: attendance === "Attending" ? pax : 0,
          attendingSession: attendance === "Attending" ? session : "None",
          message: message.trim(),
        }),
      });

      if (!res.ok) {
        throw new Error("RSVP failed");
      }

      onSubmitted({
        name: trimmedName,
        attendance,
        pax: attendance === "Attending" ? pax : 0,
        session: attendance === "Attending" ? session : "None",
        message: message.trim(),
      });

      if (message.trim()) {
        onAddWish({
          id: `wish-${Date.now()}`,
          name: trimmedName,
          attendance,
          message: message.trim(),
        });
      }

      setIsEditing(false);
    } catch {
      setError(t.rsvpError);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <ModalSheet
      open={open}
      onClose={onClose}
      title={t.rsvpTitle}
      closeLabel={t.close}
      footer={
        isEditing ? (
          <button
            type="submit"
            form="rsvp-modal-form"
            disabled={submitting}
            className="inline-flex min-h-[48px] w-full items-center justify-center rounded-xl bg-crimson px-5 py-3 text-sm font-medium uppercase tracking-[0.14em] text-champagne-light transition-colors hover:bg-crimson-deep disabled:opacity-60"
          >
            {submitting ? t.rsvpSaving : t.rsvpSubmit}
          </button>
        ) : undefined
      }
    >
      {!isEditing ? (
        <div className="flex flex-col items-center py-4 text-center">
          <CheckCircle2 className="h-11 w-11 text-champagne" />
          <h3 className="mt-3 font-display text-2xl text-champagne-light">
            {t.rsvpSavedTitle}
          </h3>
          <div className="mt-4 w-full rounded-2xl border border-champagne/20 bg-forest-deep/65 p-4 text-left text-sm">
            <p className="font-medium text-champagne-light">{name || guest.name}</p>
            <p className="mt-1 text-champagne-muted">
              {attendance === "Attending"
                ? `${t.attendingTag} · ${pax} ${lang === "id" ? "tamu" : "guest(s)"} · ${
                    session === "Both" ? t.rsvpBothSessions : session
                  }`
                : t.declinedTag}
            </p>
            {message.trim() && (
              <p className="mt-2 border-t border-champagne/10 pt-2 italic text-champagne/85">
                &ldquo;{message.trim()}&rdquo;
              </p>
            )}
          </div>

          <div className="mt-5 flex w-full flex-col gap-2.5 sm:flex-row">
            <button
              type="button"
              onClick={() => downloadIcsFile(guest.invitedSessions, lang)}
              className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-xl bg-crimson px-4 py-2.5 text-xs font-medium uppercase tracking-wider text-champagne-light hover:bg-crimson-deep"
            >
              <CalendarPlus className="h-4 w-4" />
              <span>{t.calendarIcs}</span>
            </button>
            <button
              type="button"
              onClick={() => setIsEditing(true)}
              className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-xl border border-champagne/30 bg-forest-deep/70 px-4 py-2.5 text-xs font-medium uppercase tracking-wider text-champagne hover:bg-forest-card"
            >
              <Edit3 className="h-4 w-4" />
              <span>{t.rsvpEdit}</span>
            </button>
          </div>
        </div>
      ) : (
        <form id="rsvp-modal-form" onSubmit={handleSubmit} className="space-y-4">
          {guest.isKnownGuest && (
            <div className="flex items-center justify-between gap-2 rounded-xl border border-champagne/20 bg-forest-deep/60 px-3.5 py-2.5 text-xs">
              <span className="text-champagne-muted">
                {t.rsvpReservedPrefix}{" "}
                <strong className="text-champagne-light">{maxSeats}</strong>{" "}
                {t.rsvpSeatsWord}
              </span>
              <button
                type="button"
                onClick={() => {
                  const next = !overrideGuest;
                  setOverrideGuest(next);
                  setName(next ? "" : guest.name);
                }}
                className="shrink-0 underline underline-offset-2 text-champagne hover:text-champagne-light"
              >
                {overrideGuest ? t.rsvpUseMyInvite : t.rsvpNotYou}
              </button>
            </div>
          )}

          {/* Guest Name */}
          <div>
            <label
              htmlFor="rsvp-name"
              className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-champagne-muted"
            >
              {t.rsvpNameLabel}
            </label>
            <input
              id="rsvp-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              readOnly={guest.isKnownGuest && !overrideGuest}
              required
              autoComplete="name"
              className="min-h-[46px] w-full rounded-xl border border-champagne/25 bg-[#1a251d] px-3.5 py-2.5 text-base text-champagne-light placeholder:text-champagne-muted/50 read-only:opacity-85"
            />
          </div>

          {/* Attendance Toggle */}
          <fieldset>
            <legend className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-champagne-muted">
              {t.rsvpAttendanceLabel}
            </legend>
            <div className="grid grid-cols-2 gap-2.5">
              {(["Attending", "Declined"] as const).map((status) => {
                const active = attendance === status;
                return (
                  <button
                    key={status}
                    type="button"
                    onClick={() => setAttendance(status)}
                    aria-pressed={active}
                    className={`min-h-[48px] rounded-xl border px-3 py-2 text-sm font-medium transition-colors ${
                      active
                        ? "border-champagne bg-crimson text-champagne-light"
                        : "border-champagne/20 bg-[#1a251d] text-champagne-muted hover:text-champagne"
                    }`}
                  >
                    {status === "Attending" ? t.rsvpAccepts : t.rsvpDeclines}
                  </button>
                );
              })}
            </div>
          </fieldset>

          {/* Progressive Disclosure: Pax & Session */}
          {attendance === "Attending" && (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="rsvp-pax"
                  className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-champagne-muted"
                >
                  {t.rsvpPaxLabel}
                </label>
                <select
                  id="rsvp-pax"
                  value={pax}
                  onChange={(e) => setPax(Number(e.target.value))}
                  className="min-h-[46px] w-full rounded-xl border border-champagne/25 bg-[#1a251d] px-3 py-2.5 text-base text-champagne-light"
                >
                  {seatOptions.map((n) => (
                    <option key={n} value={n}>
                      {n} {lang === "id" ? "tamu" : n === 1 ? "guest" : "guests"}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="rsvp-session"
                  className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-champagne-muted"
                >
                  {t.rsvpSessionLabel}
                </label>
                <select
                  id="rsvp-session"
                  value={session}
                  onChange={(e) => setSession(e.target.value)}
                  className="min-h-[46px] w-full rounded-xl border border-champagne/25 bg-[#1a251d] px-3 py-2.5 text-base text-champagne-light"
                >
                  {guest.invitedSessions === "both" && (
                    <option value="Both">{t.rsvpBothSessions}</option>
                  )}
                  {(guest.invitedSessions === "both" ||
                    guest.invitedSessions === "akad") && (
                    <option value="Akad Nikah">
                      {lang === "id" ? "Akad Nikah" : "Holy Matrimony"}
                      {" (15.00–17.00)"}
                    </option>
                  )}
                  {(guest.invitedSessions === "both" ||
                    guest.invitedSessions === "resepsi") && (
                    <option value="Resepsi">
                      {lang === "id" ? "Resepsi" : "Wedding Reception"}
                      {" (19.00–21.00)"}
                    </option>
                  )}
                </select>
              </div>
            </div>
          )}

          {/* Optional Blessing / Note */}
          <div>
            <label
              htmlFor="rsvp-message"
              className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-champagne-muted"
            >
              {t.rsvpMessageLabel}
            </label>
            <textarea
              id="rsvp-message"
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder={t.rsvpMessagePlaceholder}
              className="w-full rounded-xl border border-champagne/25 bg-[#1a251d] px-3.5 py-2.5 text-base text-champagne-light placeholder:text-champagne-muted/50"
            />
          </div>

          {error && (
            <p role="alert" className="text-xs font-medium text-crimson-soft">
              {error}
            </p>
          )}
        </form>
      )}
    </ModalSheet>
  );
}
