import type { InvitedSessions, Language } from "./types";
import { WEDDING_CONFIG } from "./weddingConfig";

function getCalendarWindow(sessions: InvitedSessions) {
  const { akad, resepsi } = WEDDING_CONFIG.event.sessions;
  if (sessions === "akad") {
    return {
      startUTC: akad.startUTC,
      endUTC: akad.endUTC,
      summaryId: "Akad Nikah Salma & Aby",
      summaryEn: "Akad Nikah of Salma & Aby",
      detailsId: `Akad Nikah (${akad.timeWithTz}) di ${WEDDING_CONFIG.venue.fullName}, Jakarta Selatan.`,
      detailsEn: `Akad Nikah (${akad.timeWithTz}) at ${WEDDING_CONFIG.venue.fullName}, South Jakarta.`,
    };
  }
  if (sessions === "resepsi") {
    return {
      startUTC: resepsi.startUTC,
      endUTC: resepsi.endUTC,
      summaryId: "Resepsi Pernikahan Salma & Aby",
      summaryEn: "Wedding Reception of Salma & Aby",
      detailsId: `Resepsi (${resepsi.timeWithTz}) di ${WEDDING_CONFIG.venue.fullName}, Jakarta Selatan.`,
      detailsEn: `Reception (${resepsi.timeWithTz}) at ${WEDDING_CONFIG.venue.fullName}, South Jakarta.`,
    };
  }
  return {
    startUTC: akad.startUTC,
    endUTC: resepsi.endUTC,
    summaryId: "Pernikahan Salma & Aby",
    summaryEn: "Wedding of Salma & Aby",
    detailsId: `Akad Nikah (${akad.timeWithTz}) & Resepsi (${resepsi.timeWithTz}) di ${WEDDING_CONFIG.venue.fullName}, Jakarta Selatan.`,
    detailsEn: `Akad Nikah (${akad.timeWithTz}) & Reception (${resepsi.timeWithTz}) at ${WEDDING_CONFIG.venue.fullName}, South Jakarta.`,
  };
}

export function buildGoogleCalendarUrl(
  sessions: InvitedSessions,
  lang: Language
): string {
  const win = getCalendarWindow(sessions);
  const title = encodeURIComponent(lang === "id" ? win.summaryId : win.summaryEn);
  const details = encodeURIComponent(lang === "id" ? win.detailsId : win.detailsEn);
  const location = encodeURIComponent(
    `${WEDDING_CONFIG.venue.fullName}, ${WEDDING_CONFIG.venue.fullAddress}`
  );
  return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&dates=${win.startUTC}/${win.endUTC}&details=${details}&location=${location}`;
}

export function downloadIcsFile(sessions: InvitedSessions, lang: Language): void {
  const win = getCalendarWindow(sessions);
  const summary = lang === "id" ? win.summaryId : win.summaryEn;
  const details = lang === "id" ? win.detailsId : win.detailsEn;
  const location = `${WEDDING_CONFIG.venue.fullName}, ${WEDDING_CONFIG.venue.fullAddress}`;

  const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Salma and Aby Wedding//EN",
    "BEGIN:VEVENT",
    `DTSTART:${win.startUTC}`,
    `DTEND:${win.endUTC}`,
    `SUMMARY:${summary}`,
    `DESCRIPTION:${details}`,
    `LOCATION:${location}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");

  const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = "salma-aby-wedding.ics";
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}
