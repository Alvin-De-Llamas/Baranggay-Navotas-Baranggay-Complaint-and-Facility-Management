// Sample data for the tanod portal. Replace with API calls later.
export const TANOD_NAME = "Pineda";

export const INITIAL_DISPATCHES = [
  { ref: "CMP-0006", cat: "Noise", house: "House no. 8", desc: "Loud karaoke past 11 PM every night.", from: "Oct 9, 9:02 AM", status: "New" },
  { ref: "CMP-0003", cat: "Garbage / sanitation", house: "House no. 21", desc: "Uncollected garbage beside the drainage.", from: "Oct 9, 8:15 AM", status: "New" },
  { ref: "CMP-0002", cat: "Peace and order", house: "House no. 5", desc: "Group of people causing a disturbance at the corner.", from: "Oct 8, 8:50 PM", status: "Accepted" },
];

export const INITIAL_HISTORY = [
  { ref: "INC-0002", type: "Garbage / sanitation", house: "House no. 12", date: "Sep 20, 2026", outcome: "Resolved on site", status: "Closed" },
  { ref: "INC-0001", type: "Disturbance or fight", house: "House no. 3", date: "Sep 14, 2026", outcome: "Parties separated", status: "Closed" },
];
