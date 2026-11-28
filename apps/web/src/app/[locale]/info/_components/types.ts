export interface Restaurant {
  id: string;
  name: string;
  description: string | null;
  address: string | null;
  phone: string | null;
  email: string | null;
  latitude: number | null;
  longitude: number | null;
  googlePlaceId: string | null;
  googleMapQuery: string | null;
  openingHours: Record<string, string> | null;
  holidays: Record<string, unknown> | string[] | null;
  socialLinks:
    | Array<{ id?: string; label: string; url: string; icon?: string; sortOrder?: number }>
    | Record<string, string>
    | null;
}
