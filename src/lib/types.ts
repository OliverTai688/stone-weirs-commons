export type Locale = "zh-Hant" | "en";
export type I18nText = Partial<Record<Locale | string, string>>;

export type CrmClass = "E39" | "E53" | "E5" | "E22" | "E18" | "E73";
export type GeoTier = "public" | "generalized" | "restricted";
export type FpicStatus = "obtained" | "assumed" | "pending" | "withdrawn";
export type Sensitivity = "low" | "medium" | "high";
export type GovStatus = "draft" | "in_review" | "approved" | "withdrawn";

export interface Governance {
  fpic: FpicStatus;
  license: I18nText;
  geoTier: GeoTier;
  sensitivity: Sensitivity;
  reviewerRole: I18nText;
  status: GovStatus;
}

/** What a question asks for; "about" is an open "tell me about it", which any record that says what the thing is also answers. */
export type QuestionKind =
  | "about" | "what" | "name" | "purpose" | "material" | "recipe" | "speed" | "when" | "where"
  | "keeper" | "author" | "source" | "before" | "change" | "origin" | "inside" | "same" | "check";

export interface Entity {
  id: string; // e.g. PL-03
  nodeSlug: string;
  crmClass: CrmClass;
  label: I18nText;
  /** Shown first to every visitor: plain words. */
  description: I18nText;
  /** How the record is catalogued, for researchers. Shown after the description, one step further in. */
  note?: I18nText;
  terms?: { term: string; romanization?: string; language: string; gloss?: string }[];
  keywords: string[]; // retrieval hints (zh + en)
  /** Questions this record's own text answers; the demo engine shows it for these only (server/answerable.ts). */
  answers?: { about: string[]; kinds: QuestionKind[] }[];
  /** Words this record mentions only to say it isn't so; a reply citing it can't state them as fact (server/grounded.ts). */
  denies?: string[];
  /** Said after the record whenever it is part of an answer, for what a visitor might otherwise read into it. */
  caution?: I18nText;
  source: string; // provenance: wasDerivedFrom
  governance: Governance;
}

export interface Relation {
  id: string;
  from: string;
  to: string;
  property: string; // CIDOC-CRM property code
  label: I18nText;
}

export type NodeType = "community" | "museum" | "research" | "government";
export type NodeStatus = "active" | "invited";

export interface LocalNode {
  slug: string;
  name: I18nText;
  type: NodeType;
  country: string; // ISO 3166
  countryName: I18nText;
  /** privacy-processed display coordinates (never precise for generalized/restricted) */
  display: { lat: number; lng: number };
  geoTier: GeoTier;
  languages: string[];
  summary: I18nText;
  tags: I18nText[];
  status: NodeStatus;
}

export interface NodeLink {
  from: string;
  to: string;
  type: "shared-theme" | "cross-research" | "citation";
  label: I18nText;
}

export interface Profile {
  id: string;
  fullName: string;
  email: string;
  persona: "researcher" | "museum" | "community" | "student" | "other";
  country: string;
  organization?: string;
  interests: string[];
  contactConsent: boolean;
  signupSource: string;
  createdAt: string;
  nodeSlug?: string;
  tags?: string[];
}
