// Sample data for the admin portal. Replace with API calls later.
export const TANODS = ["Hepe Ernest"];

export const INITIAL_ACCOUNTS = [
  { ref: "ACC-0004", name: "Pedro Santos", email: "pedro.santos@email.com", mobile: "0917 123 4567", addr: "45 Rizal Ave., Navotas", date: "Oct 9, 2026", status: "Pending" },
  { ref: "ACC-0003", name: "Liza Mendoza", email: "liza.m@email.com", mobile: "0928 555 0192", addr: "7 Mabini St., Navotas", date: "Oct 9, 2026", status: "Pending" },
  { ref: "ACC-0002", name: "Carlo Dizon", email: "carlo.d@email.com", mobile: "0915 220 7788", addr: "Blk 3 Lot 5, Navotas", date: "Oct 7, 2026", status: "Approved" },
  { ref: "ACC-0001", name: "Rey Gonzales", email: "rey.g@email.com", mobile: "0999 111 2233", addr: "Quezon City", date: "Oct 6, 2026", status: "Rejected" },
];

export const INITIAL_RESERVATIONS = [
  { ref: "RSV-0005", who: "Juan Dela Cruz", fac: "Covered Court", when: "Oct 14 · 6:00–9:00 PM", purpose: "Basketball league", status: "Pending" },
  { ref: "RSV-0004", who: "Maria Santos", fac: "Tables & Chairs", when: "Oct 8", purpose: "Birthday party", status: "Approved" },
  { ref: "RSV-0003", who: "Jose Villar", fac: "Sound System", when: "Oct 10", purpose: "Barangay program", status: "Scheduled", sched: "Oct 10, 8:00 AM" },
  { ref: "RSV-0002", who: "Ana Reyes", fac: "Covered Court", when: "Oct 5 · 6:00–9:00 PM", purpose: "Zumba session", status: "Picked up" },
  { ref: "RSV-0001", who: "Grace Tan", fac: "Barangay Hall", when: "Sep 28", purpose: "Family meeting", status: "Returned" },
];

export const INITIAL_COMPLAINTS = [
  { ref: "CMP-0005", who: "Ana Reyes", house: "House no. 8", cat: "Noise", desc: "Loud karaoke past 11 PM every night.", status: "Pending" },
  { ref: "CMP-0004", who: "Pedro Santos", house: "House no. 30", cat: "Road or drainage", desc: "Clogged drainage causing flooding.", status: "Pending" },
  { ref: "CMP-0003", who: "Jose Villar", house: "House no. 21", cat: "Garbage / sanitation", desc: "Uncollected garbage beside the drainage.", status: "Dispatched", tanod: "Hepe Ernest" },
  { ref: "CMP-0002", who: "Grace Tan", house: "House no. 5", cat: "Peace and order", desc: "Group of people causing a disturbance at the corner.", status: "Report submitted", tanod: "Hepe Ernest" },
  { ref: "CMP-0001", who: "Juan Dela Cruz", house: "House no. 12", cat: "Garbage / sanitation", desc: "Garbage pile in front of the house.", status: "Resolved", tanod: "Hepe Ernest" },
];

export const INITIAL_REPORTS = [
  { ref: "INC-0003", link: "Self-reported", tanod: "Hepe Ernest", time: "Oct 9, 1:20 AM", details: "Stray fight near the covered court. Two individuals involved.", action: "Separated both parties and sent them home.", status: "Submitted" },
  { ref: "INC-0002", link: "CMP-0002", tanod: "Hepe Ernest", time: "Oct 8, 9:40 PM", details: "Found five individuals drinking in the street.", action: "Verbal warning given. The group dispersed. No injuries.", status: "Submitted" },
  { ref: "INC-0001", link: "CMP-0001", tanod: "Hepe Ernest", time: "Sep 20, 3:15 PM", details: "Garbage pile blocking the sidewalk.", action: "Coordinated pick-up with the garbage truck.", status: "Closed" },
];

export const INITIAL_NOTICES = [
  { t: "Free anti-rabies vaccination", to: "All residents", type: "Announcement", d: "Sep 26, 2026" },
];

// which statuses belong to each tab
export const RESERVATION_GROUPS = { Pending: ["Pending"], Active: ["Approved", "Scheduled", "Picked up"], Done: ["Returned", "Rejected"] };
export const COMPLAINT_GROUPS = { Pending: ["Pending"], "In progress": ["Dispatched", "Report submitted"], Closed: ["Resolved", "Rejected"] };
