export interface LeadSpecs {
  category?: string;
  roofingSystem: string;
  insulation: string;
  linearDeck: string;
  cappingFlashing: string | null;
  foam: string;
  coating: string;
}

export interface LeadAttachment {
  name: string;
  size: number;
  type: string;
}

export interface LeadCustomer {
  name: string;
  company: string;
  phone: string;
  email: string;
  location: string;
  quotationDeadline: string;
}

export interface LeadRequest {
  id: string;
  createdAt: string;
  status: "pending" | "claimed";
  claimedBy: string | null;
  claimedAt: string | null;
  specs: LeadSpecs;
  attachment: LeadAttachment | null;
  customer: LeadCustomer;
}

export interface ContactMember {
  id: string;
  name: string;
  role: string;
  department: string;
  phone: string;
  whatsapp: string;
  email: string;
  avatarUrl: string;
  isHQ?: boolean;
}

export type TrackedPagePath = "/" | "/select" | "/contact" | "/admin";

export type FunnelStepKey =
  | "step1"
  | "step2"
  | "step3"
  | "step4"
  | "step5"
  | "step6"
  | "submitted";

export interface AnalyticsEvent {
  id: string;
  type: "page_view" | "funnel_step";
  target: string;
  timestamp: string;
}

export interface AnalyticsData {
  pageViews: Record<TrackedPagePath, number>;
  funnelSteps: Record<FunnelStepKey, number>;
  recentEvents: AnalyticsEvent[];
}

export interface DatabaseSchema {
  leads: LeadRequest[];
  contacts: ContactMember[];
  analytics: AnalyticsData;
}

export interface ApiErrorEnvelope {
  error: {
    code: string;
    message: string;
  };
}
