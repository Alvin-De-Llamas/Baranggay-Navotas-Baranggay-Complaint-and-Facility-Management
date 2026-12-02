// image files go in the /public folder
export const facilities = [
  { id: "court", name: "Covered Court", img: "covered-court.jpg", icon: "🏟️", home: true,
    homeDesc: "Sports, assemblies, and events", desc: "Capacity 200 · Sports and events",
    status: "avail", label: "Available", login: "Log in to reserve the Covered Court." },
  { id: "hall", name: "Barangay Hall", img: "hall.jpg", icon: "🏛️", home: true,
    homeDesc: "Meetings and gatherings", desc: "Capacity 80 · Meetings",
    status: "resv", label: "Reserved Oct 12", login: "Log in to reserve the Barangay Hall." },
  { id: "tables", name: "Tables & Chairs", img: "tables-chairs.jpg", icon: "🪑", home: true,
    homeDesc: "40 sets in stock", desc: "40 sets in stock",
    status: "avail", label: "Available", login: "Log in to borrow tables and chairs." },
  { id: "sound", name: "Sound System", img: "sound-system.jpg", icon: "🔊", home: false,
    homeDesc: "Speakers and microphones", desc: "Speakers and microphones",
    status: "avail", label: "Available", login: "Log in to borrow the Sound System." },
];
