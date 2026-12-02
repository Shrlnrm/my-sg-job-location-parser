export type CountryCode = 'MY' | 'SG';

export interface LocationInput {
  location?: string;
  title?: string;
  extra?: string[];
  country?: string;
}

export interface CountryPlace {
  state: string | null;
  city: string | null;
}

export interface LocationClassification {
  countries: CountryCode[];
  byCountry: Partial<Record<CountryCode, CountryPlace>>;
  reason: string;
}

export declare const MY_STATES: readonly string[];
export declare const SG_REGIONS: readonly string[];

export declare function classifyLocation(input?: LocationInput): LocationClassification | null;
export declare function normaliseCountry(raw: unknown): string;
