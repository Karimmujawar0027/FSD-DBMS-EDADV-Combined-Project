export type CivicIssueGalleryCategory =
  | "Roads & Infrastructure"
  | "Street Lighting"
  | "Waste Management"
  | "Drainage"
  | "Water Supply"
  | "Footpath & Accessibility"
  | "Public Safety"
  | "Public Facilities"
  | "Traffic & Road Safety";

export interface CivicIssueGalleryItem {
  id: string;
  title: string;
  category: CivicIssueGalleryCategory;
  imagePath: string;
  imageAlt: string;
  description: string;
  impact: string;
  suggestedAction: string;
  reportSlug:
    | "roads"
    | "streetlights"
    | "garbage"
    | "drainage"
    | "water"
    | "infrastructure";
}

export const CIVIC_GALLERY_CATEGORIES: Array<
  "All Issues" | CivicIssueGalleryCategory
> = [
  "All Issues",
  "Roads & Infrastructure",
  "Street Lighting",
  "Waste Management",
  "Drainage",
  "Water Supply",
  "Public Safety",
  "Public Facilities",
  "Traffic & Road Safety",
  "Footpath & Accessibility",
];

export const CIVIC_ISSUES_GALLERY: CivicIssueGalleryItem[] = [
  {
    id: "issue-01",
    title: "Dangerous Road Potholes",
    category: "Roads & Infrastructure",
    imagePath: "/images/civic-issues/road-potholes.jpg",
    imageAlt:
      "Damaged Indian city asphalt road showing multiple deep potholes and cracked road surface during daylight",
    description:
      "Damaged asphalt surfaces and deep potholes create sudden hazards for two-wheelers, commuters, and emergency vehicles.",
    impact:
      "Damaged roads increase accident risks, cause vehicle suspension damage, and slow down daily neighborhood traffic.",
    suggestedAction:
      "Inspect the damaged road stretch, barricade deep craters, and schedule cold-mix or hot-mix resurfacing.",
    reportSlug: "roads",
  },
  {
    id: "issue-02",
    title: "Broken Residential Streetlight",
    category: "Street Lighting",
    imagePath: "/images/civic-issues/broken-streetlight.jpg",
    imageAlt:
      "Tilted and non-functional streetlight pole on a dimly lit Indian residential street at dusk",
    description:
      "Malfunctioning or tilted municipal street lamps leave residential corridors poorly lit after sunset.",
    impact:
      "Dimly lit stretches reduce pedestrian visibility at night and create safety vulnerabilities near intersections and lanes.",
    suggestedAction:
      "Dispatch the municipal electrical maintenance crew to test the feeder line, realign the pole, and replace the LED fixture.",
    reportSlug: "streetlights",
  },
  {
    id: "issue-03",
    title: "Overflowing Municipal Garbage Bins",
    category: "Waste Management",
    imagePath: "/images/civic-issues/garbage-overflow.jpg",
    imageAlt:
      "Municipal garbage bins overflowing with household plastic and solid waste onto an Indian urban street",
    description:
      "Uncollected household waste and plastic debris spilling outside roadside municipal bins obstruct walkways.",
    impact:
      "Accumulated organic and plastic waste causes foul odor, attracts stray animals, and blocks adjacent roadside drains.",
    suggestedAction:
      "Schedule immediate compactor clearance, sanitize the bin pad, and increase pickup frequency for the ward route.",
    reportSlug: "garbage",
  },
  {
    id: "issue-04",
    title: "Blocked Roadside Stormwater Drain",
    category: "Drainage",
    imagePath: "/images/civic-issues/blocked-drainage.jpg",
    imageAlt:
      "Blocked concrete roadside drain choked with plastic debris and stagnant dirty water along an Indian street",
    description:
      "Open roadside drainage channels clogged with silt, plastic packaging, and leaves prevent rainwater runoff.",
    impact:
      "Stagnant drain water creates breeding grounds for mosquitoes and causes localized street flooding during rain.",
    suggestedAction:
      "Carry out manual or suction desilting of the blocked channel and install protective grating over entry points.",
    reportSlug: "drainage",
  },
  {
    id: "issue-05",
    title: "Leaking Municipal Water Pipeline",
    category: "Water Supply",
    imagePath: "/images/civic-issues/water-pipeline-leakage.jpg",
    imageAlt:
      "Water leaking steadily from an exposed municipal supply pipe joint onto a wet Indian street edge",
    description:
      "Damaged distribution joints and cracked service pipes release treated drinking water continuously onto the roadway.",
    impact:
      "Continuous leakage lowers household water pressure downstream, wastes potable supply, and erodes road asphalt.",
    suggestedAction:
      "Isolate the zonal distribution valve, repair or clamp the leaking pipe joint, and check surrounding pressure.",
    reportSlug: "water",
  },
  {
    id: "issue-07",
    title: "Fallen Tree Obstructing Roadway",
    category: "Public Safety",
    imagePath: "/images/civic-issues/fallen-tree.jpg",
    imageAlt:
      "Large fallen tree trunk and branches partially blocking an asphalt Indian city road after storm winds",
    description:
      "Storm-damaged tree trunks and heavy branches fallen across urban streets obstruct traffic and overhead utility lines.",
    impact:
      "Blocked carriageways halt emergency movement and risk damaging nearby electrical wires and parked vehicles.",
    suggestedAction:
      "Coordinate emergency tree-cutting and parks response teams to clear debris and inspect adjacent overhead cables.",
    reportSlug: "infrastructure",
  },
  {
    id: "issue-08",
    title: "Illegal Roadside Construction Dumping",
    category: "Waste Management",
    imagePath: "/images/civic-issues/illegal-dumping.jpg",
    imageAlt:
      "Construction rubble, broken bricks, sand, and concrete debris illegally dumped along an Indian city street",
    description:
      "Unauthorized piles of bricks, sand, and concrete rubble dumped along street edges narrow usable road space.",
    impact:
      "Unregulated construction debris generates airborne dust, blocks drainage shoulders, and creates blind spots for motorists.",
    suggestedAction:
      "Issue sanitation enforcement notice, clear debris to designated C&D processing site, and monitor repeat dumping spots.",
    reportSlug: "garbage",
  },
  {
    id: "issue-09",
    title: "Malfunctioning Intersection Traffic Signal",
    category: "Traffic & Road Safety",
    imagePath: "/images/civic-issues/damaged-traffic-signal.jpg",
    imageAlt:
      "Non-working and tilted traffic signal pole with unlit signal heads at a busy Indian road intersection",
    description:
      "Unlit, flickering, or damaged signal heads at busy urban junctions leave cross-traffic unregulated during peak hours.",
    impact:
      "Signal outages lead to severe intersection bottlenecks, right-of-way confusion, and higher collision risks.",
    suggestedAction:
      "Deploy temporary traffic marshals while electrical technicians inspect the controller box, wiring, and signal heads.",
    reportSlug: "streetlights",
  },
  {
    id: "issue-10",
    title: "Monsoon Street Waterlogging",
    category: "Drainage",
    imagePath: "/images/civic-issues/street-waterlogging.jpg",
    imageAlt:
      "Indian residential street submerged in standing murky rainwater with vehicles moving slowly after heavy rain",
    description:
      "Standing rainwater submerging residential streets after heavy showers indicates inadequate stormwater outlet capacity.",
    impact:
      "Waterlogging stalls daily commuters, damages parked vehicles, and conceals open drains or potholes beneath murky water.",
    suggestedAction:
      "Deploy mobile dewatering pumps, clear choked storm inlets, and audit street slope drainage gradients.",
    reportSlug: "drainage",
  },
  {
    id: "issue-12",
    title: "Broken or Open Road Manhole Cover",
    category: "Public Safety",
    imagePath: "/images/civic-issues/broken-manhole.jpg",
    imageAlt:
      "Cracked and partially open concrete manhole cover exposing a deep drainage shaft on an Indian city road",
    description:
      "Shattered or dislodged manhole covers expose deep underground utility chambers directly within active lanes.",
    impact:
      "Open manholes represent an urgent fall and vehicle-entrapment hazard, especially during low light or rainfall.",
    suggestedAction:
      "Place reflective warning barricades immediately and install a heavy-duty reinforced concrete or ductile iron cover.",
    reportSlug: "drainage",
  },
  {
    id: "issue-13",
    title: "Damaged Concrete Road Divider",
    category: "Roads & Infrastructure",
    imagePath: "/images/civic-issues/damaged-road-divider.jpg",
    imageAlt:
      "Cracked concrete road median divider with broken reflector markers on an Indian multi-lane urban street",
    description:
      "Crumbled median blocks and missing reflective studs along arterial roads weaken lane separation and night guidance.",
    impact:
      "Broken divider chunks scatter onto traffic lanes and reduce nighttime visibility for oncoming motorists.",
    suggestedAction:
      "Replace shattered precast median segments, clear concrete debris, and install fresh reflective cat-eye markers.",
    reportSlug: "roads",
  },
];

/**
 * Remaining 3 issue definitions prepared for generation once image model quota resets:
 * - /images/civic-issues/damaged-footpath.jpg
 * - /images/civic-issues/damaged-public-bench.jpg
 * - /images/civic-issues/public-toilet-maintenance.jpg
 */
export const PENDING_CIVIC_ISSUES_BY_QUOTA: CivicIssueGalleryItem[] = [
  {
    id: "issue-06",
    title: "Cracked & Uneven Pedestrian Footpath",
    category: "Footpath & Accessibility",
    imagePath: "/images/civic-issues/damaged-footpath.jpg",
    imageAlt:
      "Broken concrete pedestrian footpath with dislodged paver tiles and uneven slabs on an Indian city sidewalk",
    description:
      "Broken interlocking pavers, displaced concrete slabs, and missing curb tiles force pedestrians onto active traffic lanes.",
    impact:
      "Uneven walkways pose tripping hazards for senior citizens, school children, and wheelchair or stroller users.",
    suggestedAction:
      "Relay damaged paver blocks, level concrete bedding, and restore accessible curb ramps along the walkway.",
    reportSlug: "roads",
  },
  {
    id: "issue-11",
    title: "Broken Public Park Seating Bench",
    category: "Public Facilities",
    imagePath: "/images/civic-issues/damaged-public-bench.jpg",
    imageAlt:
      "Damaged wooden and metal public seating bench with broken slats in an Indian municipal park",
    description:
      "Splintered wooden slats, rusted frames, and broken supports render neighborhood park benches unsafe to sit on.",
    impact:
      "Exposed sharp edges or rusted bolts can injure park visitors and reduce resting spaces for elderly residents.",
    suggestedAction:
      "Repair or replace broken bench slats and brackets and repaint structural steel frames with anti-corrosion coating.",
    reportSlug: "infrastructure",
  },
  {
    id: "issue-14",
    title: "Poorly Maintained Public Toilet Facility",
    category: "Public Facilities",
    imagePath: "/images/civic-issues/public-toilet-maintenance.jpg",
    imageAlt:
      "Neglected municipal public toilet block entrance showing broken door hinge, stained tiles, and poor upkeep",
    description:
      "Broken doors, clogged plumbing, and unsanitary surfaces make public convenience blocks unusable for daily commuters.",
    impact:
      "Unusable municipal toilets create public hygiene concerns in market areas, bus stands, and busy civic corridors.",
    suggestedAction:
      "Perform deep sanitation cleaning, repair doors and water taps, and enforce daily municipal housekeeping logs.",
    reportSlug: "infrastructure",
  },
];
