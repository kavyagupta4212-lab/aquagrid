export type Language = 'en' | 'hi';

export type AquaPage =
  | 'dashboard'
  | 'supply'
  | 'analytics'
  | 'leakage'
  | 'assistant'
  | 'rainwater'
  | 'alerts'
  | 'quality'
  | 'community'
  | 'admin';

export type SupplyStatus = 'available' | 'low_supply' | 'interrupted';

export type SeverityLevel = 'nominal' | 'warning' | 'critical';

export interface BilingualText {
  en: string;
  hi: string;
}

export interface WardSupplyZone {
  id: string;
  ward: string;
  name: BilingualText;
  sourcePlant: 'Ramnagara WTP' | 'Ranjhi WTP' | 'Lalpur WTP';
  lat: number;
  lng: number;
  status: SupplyStatus;
  scheduleMorning: string;
  scheduleEvening: string;
  pressureBar: number;
  availabilityPct: number;
  population: number;
  dailyDemandMLD: number;
  tankersAssigned: number;
}

export interface LeakageReportDoc {
  id: string;
  reporterUid: string;
  reporterLabel: string;
  ward: string;
  locality: string;
  issueType: 'leakage' | 'low_pressure' | 'contamination' | 'burst';
  severity: SeverityLevel;
  description: string;
  lat: number;
  lng: number;
  photoName?: string;
  status: 'reported' | 'dispatched' | 'resolved';
  createdAtLabel: string;
  isDemo?: boolean;
}

export interface UsageLogDoc {
  id: string;
  ownerUid: string;
  dateStr: string;
  litersUsed: number;
  householdSize: number;
  ward: string;
}

export interface RainwaterPlanDoc {
  id: string;
  ownerUid: string;
  ward: string;
  roofAreaSqm: number;
  estimatedAnnualLiters: number;
  estimatedCostInr: number;
  annualSavingsInr: number;
}

export interface WardAlertDoc {
  id: string;
  titleEn: string;
  titleHi: string;
  ward: string;
  severity: SeverityLevel;
  category: 'shortage' | 'maintenance' | 'excess_usage' | 'emergency';
  messageEn: string;
  messageHi: string;
  timestampLabel: string;
}

export interface CitizenProfileDoc {
  uid: string;
  displayName: string;
  ward: string;
  conservationScore: number;
  waterSavedLiters: number;
  badges: string[];
}

export interface WaterQualityStation {
  id: string;
  name: BilingualText;
  source: BilingualText;
  ph: number;
  tdsPpm: number;
  turbidityNtu: number;
  chlorineMgL: number;
  status: SeverityLevel;
}

export interface ConservationChallenge {
  id: string;
  title: BilingualText;
  description: BilingualText;
  savingsLitersPerDay: number;
  points: number;
}
