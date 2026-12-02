import type { IssueCategory, MapCoordinate, NavItem, Ward } from "@/types";

export const SOLAPUR_MAP_CENTER: MapCoordinate = {
  lat: 17.6599,
  lng: 75.9064,
};

export const SOLAPUR_DEFAULT_ZOOM = 13;

export const PLATFORM_META = {
  name: "CivicCare",
  subtitle: "Civic Intelligence Platform",
  city: "Solapur",
  municipality: "Solapur Municipal Corporation",
  region: "Maharashtra, India",
  teamName: "RedField",
  phaseLabel: "Phase 1 Foundation (Demo Preview Data)",
} as const;

export const PRIMARY_NAV_ITEMS: NavItem[] = [
  { label: "Home", href: "/" },
  { label: "Explore Issues", href: "/explore" },
  { label: "Gallery", href: "/gallery" },
  { label: "Live Map", href: "/map" },
  { label: "Track Complaint", href: "/track" },
  { label: "Analytics", href: "/analytics" },
  { label: "About", href: "/about" },
];

export const ISSUE_CATEGORIES: IssueCategory[] = [
  {
    slug: "roads",
    name: "Roads & Potholes",
    shortName: "Roads",
    description:
      "Damaged road surfaces, deep potholes, broken speed breakers, and footpath hazards.",
    department: "Public Works & Road Engineering",
    slaHours: 72,
    iconName: "Construction",
    illustrationPath: "/images/categories/roads.svg",
  },
  {
    slug: "garbage",
    name: "Garbage & Sanitation",
    shortName: "Sanitation",
    description:
      "Uncollected waste bins, illegal dumping spots, missed door-to-door collection, and street sweeping.",
    department: "Solid Waste Management",
    slaHours: 24,
    iconName: "Trash2",
    illustrationPath: "/images/categories/garbage.svg",
  },
  {
    slug: "water",
    name: "Water Leakage & Supply",
    shortName: "Water Supply",
    description:
      "Burst distribution pipelines, low water pressure, contaminated supply, and valve leaks.",
    department: "Water Supply Engineering",
    slaHours: 36,
    iconName: "Droplets",
    illustrationPath: "/images/categories/water.svg",
  },
  {
    slug: "streetlights",
    name: "Streetlights & Electrical",
    shortName: "Streetlights",
    description:
      "Non-functional street lamps, flickering poles, exposed junction boxes, and dark corridors.",
    department: "Municipal Electrical Division",
    slaHours: 48,
    iconName: "Lightbulb",
    illustrationPath: "/images/categories/streetlights.svg",
  },
  {
    slug: "drainage",
    name: "Drainage & Sewage",
    shortName: "Drainage",
    description:
      "Blocked stormwater drains, overflowing manholes, waterlogging, and open sewer lines.",
    department: "Underground Drainage & Sewerage",
    slaHours: 24,
    iconName: "Waves",
    illustrationPath: "/images/categories/drainage.svg",
  },
  {
    slug: "infrastructure",
    name: "Public Infrastructure",
    shortName: "Infrastructure",
    description:
      "Damaged park benches, public toilets, bus shelters, signage, and civic building repairs.",
    department: "Urban Infrastructure & Parks",
    slaHours: 96,
    iconName: "Building2",
    illustrationPath: "/images/categories/infrastructure.svg",
  },
];

export const SOLAPUR_WARDS: Ward[] = [
  {
    id: "ward-1",
    number: 1,
    name: "Ward 1 — Vijapur Road",
    zone: "South Zone",
    center: { lat: 17.6388, lng: 75.8975 },
  },
  {
    id: "ward-4",
    number: 4,
    name: "Ward 4 — Hotgi Road",
    zone: "South-East Zone",
    center: { lat: 17.6462, lng: 75.9278 },
  },
  {
    id: "ward-7",
    number: 7,
    name: "Ward 7 — Saat Rasta & Civil Lines",
    zone: "Central Zone",
    center: { lat: 17.6615, lng: 75.9068 },
  },
  {
    id: "ward-9",
    number: 9,
    name: "Ward 9 — Railway Lines",
    zone: "Central Zone",
    center: { lat: 17.6642, lng: 75.9154 },
  },
  {
    id: "ward-12",
    number: 12,
    name: "Ward 12 — Jule Solapur",
    zone: "South Zone",
    center: { lat: 17.6328, lng: 75.9074 },
  },
  {
    id: "ward-15",
    number: 15,
    name: "Ward 15 — Akkalkot Road",
    zone: "East Zone",
    center: { lat: 17.6696, lng: 75.9355 },
  },
  {
    id: "ward-18",
    number: 18,
    name: "Ward 18 — Siddheshwar Peth",
    zone: "Core City",
    center: { lat: 17.6732, lng: 75.9036 },
  },
  {
    id: "ward-21",
    number: 21,
    name: "Ward 21 — Bhavani Peth",
    zone: "North Zone",
    center: { lat: 17.6865, lng: 75.9012 },
  },
  {
    id: "ward-24",
    number: 24,
    name: "Ward 24 — Ashok Chowk",
    zone: "East Zone",
    center: { lat: 17.6716, lng: 75.9218 },
  },
  {
    id: "ward-26",
    number: 26,
    name: "Ward 26 — Majrewadi",
    zone: "South-West Zone",
    center: { lat: 17.6425, lng: 75.8862 },
  },
];

export const WORKFLOW_STEPS = [
  {
    step: "01",
    title: "Report an Issue",
    description:
      "Submit issue details, select the civic category and Solapur ward, and attach supporting evidence.",
    iconName: "FilePlus2" as const,
  },
  {
    step: "02",
    title: "Municipal Review",
    description:
      "Complaints are categorized, checked for severity and SLA timelines, and routed to the concerned division.",
    iconName: "ClipboardCheck" as const,
  },
  {
    step: "03",
    title: "Action & Resolution",
    description:
      "Field teams inspect the site, execute repairs or cleanup, and log status updates on the public timeline.",
    iconName: "Wrench" as const,
  },
  {
    step: "04",
    title: "Citizen Confirmation",
    description:
      "Residents track every milestone via reference ID and verify resolution quality for full accountability.",
    iconName: "BadgeCheck" as const,
  },
];

export const FOOTER_LINKS = {
  quickLinks: [
    { label: "Home", href: "/" },
    { label: "Explore Issues", href: "/explore" },
    { label: "Civic Issue Gallery", href: "/gallery" },
    { label: "Live Civic Map", href: "/map" },
    { label: "Report an Issue", href: "/report" },
    { label: "Track Complaint", href: "/track" },
    { label: "Public Analytics", href: "/analytics" },
  ],
  citizenResources: [
    { label: "Help & FAQ", href: "/help" },
    { label: "About CivicCare", href: "/about" },
    { label: "Project Team (RedField)", href: "/team" },
    { label: "Citizen Portal (Phase 2)", href: "/citizen/complaints" },
    { label: "Login / Register", href: "/login" },
  ],
} as const;
