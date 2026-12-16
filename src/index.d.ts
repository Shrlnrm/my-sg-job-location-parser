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
  area?: string | null;
}

export interface DescPlace extends CountryPlace {
  area: string | null;
}

export interface DescLocationResult {
  primary: DescPlace | null;
  places: string[];
}

export interface LocationClassification {
  countries: CountryCode[];
  byCountry: Partial<Record<CountryCode, CountryPlace>>;
  reason: string;
}

export declare const MY_STATES: readonly string[];
export declare const SG_REGIONS: readonly string[];

export declare function classifyLocation(input?: LocationInput): LocationClassification | null;
export declare function extractTitleLocation(title: string, cc?: CountryCode): DescLocationResult;
export declare function extractDescLocation(description: string, cc?: CountryCode): DescLocationResult;
export declare function enrichJobPlaceFromDesc(job: Record<string, any>): boolean;
export declare function reconcileLocation(job: Record<string, any>): boolean;
export declare function normaliseCountry(raw: unknown): string;