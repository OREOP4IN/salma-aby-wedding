import type { InvitedSessions, Language, WishNote } from "./types";

export const WEDDING_CONFIG = {
  isDraftFeatures: process.env.NEXT_PUBLIC_DRAFT_FEATURES !== "false",
  couple: {
    brideShort: "Salma",
    brideFirstRest: "ALMA",
    brideDropCap: "S",
    brideRestName: "AMELLIA NUR'AINI",
    brideFull: "Salma Amellia Nur'aini",
    brideParentsId: "ANAK KE 2/3 DARI ALM. ARRIE PRASETYO & MELDA BUDIARTI",
    brideParentsEn: "2ND OF 3 CHILDREN OF THE LATE ARRIE PRASETYO & MELDA BUDIARTI",
    groomShort: "Aby",
    groomFirstLine: "RAYHAN",
    groomDropCap: "A",
    groomRestName: "BY IMTIYAZ",
    groomFull: "Rayhan Aby Imtiyaz",
    groomParentsId: "ANAK KE 1/1 DARI AHMAD DONI PERDANA & LUKY VIRDINDA LOEBIS",
    groomParentsEn: "ONLY CHILD OF AHMAD DONI PERDANA & LUKY VIRDINDA LOEBIS",
  },
  event: {
    dateDot: "01.01.2027",
    dateISO: "2027-01-01T15:00:00+07:00",
    dateDisplayId: "JUMAT, 1 JANUARI 2027",
    dateDisplayEn: "FRIDAY, JANUARY 1, 2027",
    sessions: {
      akad: {
        id: "akad",
        titleId: "AKAD NIKAH",
        titleEn: "HOLY MATRIMONY",
        time: "15.00 – 17.00",
        timeWithTz: "15.00 – 17.00 WIB",
        startUTC: "20270101T080000Z",
        endUTC: "20270101T100000Z",
      },
      resepsi: {
        id: "resepsi",
        titleId: "RESEPSI",
        titleEn: "WEDDING RECEPTION",
        time: "19.00 – 21.00",
        timeWithTz: "19.00 – 21.00 WIB",
        startUTC: "20270101T120000Z",
        endUTC: "20270101T140000Z",
      },
    },
  },
  venue: {
    nameLine1: "SANGGAR",
    nameLine2: "DE BATAVIA",
    fullName: "Sanggar De Batavia",
    addressLine1: "JL. NURUL IMAN NO.52, RT.4/RW.5,",
    addressLine2: "KEL. CIPEDAK, KEC. JAGAKARSA,",
    addressLine3: "JAKARTA SELATAN",
    fullAddress:
      "Jl. Nurul Iman No. 52, RT.4/RW.5, Kel. Cipedak, Kec. Jagakarsa, Jakarta Selatan 12630",
    mapsUrl: "https://maps.app.goo.gl/5gCeM5oiztQXuEmd7",
    qrAsset: "/images/qr/maps-qr.png",
  },
  gifts: [
    {
      bank: "Bank Negara Indonesia (BNI)",
      accountNumber: "844141431",
      accountName: "Salma Amellia Nur'aini",
    },
      {
      bank: "Bank Central Asia (BCA)",
      accountNumber: "7600083176",
      accountName: "Salma Amellia Nur'aini",
    },
    {
      bank: "Bank MAS",
      accountNumber: "1006444284",
      accountName: "Rayhan Aby Imtiyaz",
    },
    {
      bank: "Bank Syariah Indonesia (BSI)",
      accountNumber: "7348399173",
      accountName: "Rayhan Aby Imtiyaz",
    }
  ],
  draftWishes: [
    {
      id: "seed-1",
      name: "Nadia Putri",
      attendance: "Attending",
      message:
        "Semoga Salma dan Aby selalu diberi kehangatan, kesabaran, dan kebahagiaan dalam perjalanan bersama.",
      isDraftSeed: true,
    },
    {
      id: "seed-2",
      name: "Rizky Pratama",
      attendance: "Attending",
      message:
        "Barakallahu lakuma wa baraka alaikuma. Semoga menjadi keluarga yang sakinah, mawaddah, warahmah.",
      isDraftSeed: true,
    },
  ] satisfies WishNote[],
};

export const COPY: Record<
  Language,
  {
    coverTo: string;
    coverFallbackGuest: string;
    coverSubtitle: string;
    coverOpenBtn: string;
    coverScriptTitle: string;
    countdownTitle: string;
    countdownDays: string;
    countdownHours: string;
    countdownMinutes: string;
    countdownSeconds: string;
    eventEyebrow: string;
    eventHeading: string;
    tabCouple: string;
    tabEvent: string;
    flipToEvent: string;
    flipToCouple: string;
    dockRsvp: string;
    dockMap: string;
    dockCalendar: string;
    dockGift: string;
    dockWishes: string;
    dockCheckIn: string;
    draftBadge: string;
    draftGiftNotice: string;
    draftWishesNotice: string;
    rsvpTitle: string;
    rsvpReservedPrefix: string;
    rsvpSeatsWord: string;
    rsvpNotYou: string;
    rsvpUseMyInvite: string;
    rsvpNameLabel: string;
    rsvpAttendanceLabel: string;
    rsvpAccepts: string;
    rsvpDeclines: string;
    rsvpPaxLabel: string;
    rsvpSessionLabel: string;
    rsvpBothSessions: string;
    rsvpMessageLabel: string;
    rsvpMessagePlaceholder: string;
    rsvpSubmit: string;
    rsvpSaving: string;
    rsvpSavedTitle: string;
    rsvpEdit: string;
    rsvpError: string;
    venueTitle: string;
    venueOpenMaps: string;
    venueCopyAddress: string;
    venueQrCaption: string;
    checkInTitle: string;
    checkInInstruction: string;
    checkInUnavailable: string;
    calendarTitle: string;
    calendarGoogle: string;
    calendarIcs: string;
    giftTitle: string;
    giftLead: string;
    copyAccount: string;
    copied: string;
    wishesTitle: string;
    wishesEmpty: string;
    attendingTag: string;
    declinedTag: string;
    close: string;
  }
> = {
  id: {
    coverTo: "Kepada Yth.",
    coverFallbackGuest: "Tamu Undangan",
    coverSubtitle: "Undangan Pernikahan",
    coverOpenBtn: "Buka Undangan",
    coverScriptTitle: "Undangan Pernikahan",
    countdownTitle: "Waktu menuju hari pernikahan",
    countdownDays: "Hari",
    countdownHours: "Jam",
    countdownMinutes: "Menit",
    countdownSeconds: "Detik",
    eventEyebrow: "DENGAN BERBAHAGIA MENGUNDANG ANDA PADA",
    eventHeading: "PERNIKAHAN",
    tabCouple: "Mempelai",
    tabEvent: "Acara",
    flipToEvent: "Lihat Acara",
    flipToCouple: "Lihat Mempelai",
    dockRsvp: "RSVP",
    dockMap: "Lokasi",
    dockCalendar: "Simpan",
    dockGift: "Hadiah",
    dockWishes: "Ucapan",
    dockCheckIn: "Check-in",
    draftBadge: "DRAFT",
    draftGiftNotice:
      "Bagian hadiah digital masih berstatus draft. Nomor rekening dapat diperbarui sebelum undangan dibagikan.",
    draftWishesNotice:
      "Ucapan tamu saat ini masih berstatus draft (disimpan lokal hingga koneksi live selesai).",
    rsvpTitle: "Konfirmasi Kehadiran",
    rsvpReservedPrefix: "Kami menyediakan hingga",
    rsvpSeatsWord: "pax untuk Anda",
    rsvpNotYou: "Bukan nama Anda?",
    rsvpUseMyInvite: "Gunakan data undangan",
    rsvpNameLabel: "Nama Lengkap",
    rsvpAttendanceLabel: "Apakah Anda akan hadir?",
    rsvpAccepts: "Hadir",
    rsvpDeclines: "Tidak Hadir",
    rsvpPaxLabel: "Jumlah Tamu",
    rsvpSessionLabel: "Acara yang Dihadiri",
    rsvpBothSessions: "Akad Nikah & Resepsi",
    rsvpMessageLabel: "Ucapan & Doa (opsional)",
    rsvpMessagePlaceholder: "Tulis doa atau pesan singkat untuk Salma & Aby...",
    rsvpSubmit: "Kirim Konfirmasi",
    rsvpSaving: "Menyimpan...",
    rsvpSavedTitle: "Terima kasih! Konfirmasi Anda telah tercatat.",
    rsvpEdit: "Ubah Konfirmasi",
    rsvpError: "Gagal menyimpan konfirmasi. Silakan coba lagi.",
    venueTitle: "Lokasi Acara",
    venueOpenMaps: "Buka di Google Maps",
    venueCopyAddress: "Salin Alamat",
    venueQrCaption: "Pindai QR untuk petunjuk arah",
    checkInTitle: "Pass Check-in",
    checkInInstruction:
      "Tunjukkan QR ini saat check-in. Kode hanya berisi ID undangan.",
    checkInUnavailable:
      "Buka tautan undangan pribadi Anda untuk melihat pass check-in.",
    calendarTitle: "Simpan Tanggal",
    calendarGoogle: "Google Calendar",
    calendarIcs: "Unduh .ics",
    giftTitle: "Tanda Kasih",
    giftLead:
      "Kehadiran dan doa restu Anda adalah hadiah terindah bagi kami. Namun, apabila ingin memberikan tanda kasih dapat disampaikan melalui rekening berikut.",
    copyAccount: "Salin No. Rekening",
    copied: "Tersalin",
    wishesTitle: "Ucapan & Doa",
    wishesEmpty: "Belum ada ucapan. Jadilah yang pertama mengirim doa melalui RSVP.",
    attendingTag: "Hadir",
    declinedTag: "Berhalangan",
    close: "Tutup",
  },
  en: {
    coverTo: "Dear",
    coverFallbackGuest: "Honored Guest",
    coverSubtitle: "The Wedding of",
    coverOpenBtn: "Open Invitation",
    coverScriptTitle: "Wedding Invitation",
    countdownTitle: "Time until the wedding",
    countdownDays: "Days",
    countdownHours: "Hours",
    countdownMinutes: "Minutes",
    countdownSeconds: "Seconds",
    eventEyebrow: "YOU ARE CORDIALLY INVITED TO",
    eventHeading: "THE WEDDING OF",
    tabCouple: "Couple",
    tabEvent: "Event",
    flipToEvent: "Event Details",
    flipToCouple: "Couple",
    dockRsvp: "RSVP",
    dockMap: "Venue",
    dockCalendar: "Save Date",
    dockGift: "Gift",
    dockWishes: "Wishes",
    dockCheckIn: "Check-in",
    draftBadge: "DRAFT",
    draftGiftNotice:
      "Digital gift details are currently in draft mode. Account numbers can be finalized before sending invitations.",
    draftWishesNotice:
      "Guest wishes are currently in draft mode (stored locally until live sync is finalized).",
    rsvpTitle: "Kindly Reply",
    rsvpReservedPrefix: "We have reserved up to",
    rsvpSeatsWord: "seats in your honor",
    rsvpNotYou: "Not you?",
    rsvpUseMyInvite: "Use invitation name",
    rsvpNameLabel: "Full Name",
    rsvpAttendanceLabel: "Will you be attending?",
    rsvpAccepts: "Joyfully Accepts",
    rsvpDeclines: "Regretfully Declines",
    rsvpPaxLabel: "Number of Guests",
    rsvpSessionLabel: "Session Attending",
    rsvpBothSessions: "Holy Matrimony & Wedding Reception",
    rsvpMessageLabel: "Note for Salma & Aby (optional)",
    rsvpMessagePlaceholder: "Write a short blessing or note...",
    rsvpSubmit: "Send Confirmation",
    rsvpSaving: "Saving...",
    rsvpSavedTitle: "Thank you! Your response has been recorded.",
    rsvpEdit: "Edit RSVP",
    rsvpError: "Unable to save response. Please try again.",
    venueTitle: "Wedding Venue",
    venueOpenMaps: "Open in Google Maps",
    venueCopyAddress: "Copy Address",
    venueQrCaption: "Scan QR for directions",
    checkInTitle: "Check-in Pass",
    checkInInstruction:
      "Show this QR at check-in. It contains only your invitation ID.",
    checkInUnavailable:
      "Open your personalized invitation link to access your check-in pass.",
    calendarTitle: "Save the Date",
    calendarGoogle: "Google Calendar",
    calendarIcs: "Download .ics",
    giftTitle: "Wedding Gift",
    giftLead:
      "Your presence is our greatest gift. For those who wish to send a token of love, details are listed below.",
    copyAccount: "Copy Account Number",
    copied: "Copied",
    wishesTitle: "Warm Wishes",
    wishesEmpty: "No wishes yet. Send your blessing via the RSVP button.",
    attendingTag: "Attending",
    declinedTag: "Unable to attend",
    close: "Close",
  },
};

export function parseInvitedSessions(rawEvent?: string): InvitedSessions {
  const normalized = (rawEvent || "").toLowerCase();
  const hasAkad = normalized.includes("akad");
  const hasResepsi = normalized.includes("resepsi");
  if (hasAkad && hasResepsi) return "both";
  if (hasAkad) return "akad";
  if (hasResepsi) return "resepsi";
  return "both";
}
