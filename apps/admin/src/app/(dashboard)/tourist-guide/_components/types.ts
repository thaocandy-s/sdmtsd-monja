export interface Place {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  address: string | null;
  latitude: number | null;
  longitude: number | null;
  websiteUrl?: string | null;
  googleMapUrl?: string | null;
  phone?: string | null;
  openingHours?: string | null;
  imageUrl: string | null;
  images: string[];
  category: { id: string; name: string } | null;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  sortOrder: number;
}

export type PlaceForm = {
  name: string;
  slug: string;
  description: string;
  imageUrl: string;
  images: string[];
  categoryId: string;
  address: string;
  latitude: string;
  longitude: string;
  websiteUrl: string;
  googleMapUrl: string;
  openingHoursStart: string;
  openingHoursEnd: string;
};

export type CatForm = {
  name: string;
  slug: string;
  position: string;
};

export const emptyPlace: PlaceForm = {
  name: "",
  slug: "",
  description: "",
  imageUrl: "",
  images: [],
  categoryId: "",
  address: "",
  latitude: "",
  longitude: "",
  websiteUrl: "",
  googleMapUrl: "",
  openingHoursStart: "",
  openingHoursEnd: "",
};

export const emptyCat: CatForm = {
  name: "",
  slug: "",
  position: "",
};
