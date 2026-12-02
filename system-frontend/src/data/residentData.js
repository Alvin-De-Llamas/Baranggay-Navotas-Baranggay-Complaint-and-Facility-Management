// Sample data for the resident portal. Replace with API calls later.
export const RESIDENT_NAME = "Juan";

export const INITIAL_REQS = [
  { ref: "RSV-0002", type: "Reservation", what: "Tables & Chairs · Oct 8", date: "Oct 1, 2026", status: "Pending" },
  { ref: "RSV-0001", type: "Reservation", what: "Covered Court · Oct 5, 6:00 PM–9:00 PM", date: "Sep 28, 2026", status: "Approved" },
  { ref: "CMP-0001", type: "Complaint", what: "Garbage / sanitation · House no. 12", date: "Sep 20, 2026", status: "Resolved" },
];

export const INITIAL_NOTES = [
  { t: "Reservation approved", d: "Your Covered Court request for Oct 5 was approved. Pick-up is scheduled at the barangay hall.", w: "2 hours ago", u: true },
  { t: "Tanod dispatched", d: "A tanod responded to your complaint about the garbage pile near House no. 12.", w: "3 weeks ago", u: false },
  { t: "Complaint resolved", d: "Your complaint CMP-0001 was marked as resolved.", w: "3 weeks ago", u: false },
];

export const RES_ANNOUNCEMENTS = [
  { date: "SEP 26, 2026", title: "Free anti-rabies vaccination", text: "Barangay hall, this Saturday, 8:00 AM to 12:00 NN." },
  { date: "SEP 20, 2026", title: "Barangay assembly", text: "All residents are invited to the covered court." },
  { date: "SEP 15, 2026", title: "Tanod night patrol schedule", text: "Extended night patrols start next week." },
];

export const FACILITY_NAMES = ["Covered Court", "Barangay Hall", "Tables & Chairs", "Sound System"];
export const COMPLAINT_CATEGORIES = ["Noise", "Garbage / sanitation", "Road or drainage", "Peace and order", "Other"];
