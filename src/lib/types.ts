export type InvitedSessions = "both" | "akad" | "resepsi";
export type Language = "id" | "en";
export type CardFace = "couple" | "event";
export type ActiveModal = "rsvp" | "venue" | "gift" | "wishes" | "checkin" | null;
export type AttendanceStatus = "Attending" | "Declined" | "";

export interface GuestRecord {
  uuid: string;
  name: string;
  side?: string;
  category?: string;
  rawEvent?: string;
  invitedSessions: InvitedSessions;
  maxPax: number;
  rsvpStatus: AttendanceStatus;
  attendingPax?: number;
  attendingSession?: string;
  message?: string;
  updatedAt?: string;
  isKnownGuest: boolean;
}

export interface WishNote {
  id: string;
  name: string;
  attendance: "Attending" | "Declined";
  message: string;
  isDraftSeed?: boolean;
}
