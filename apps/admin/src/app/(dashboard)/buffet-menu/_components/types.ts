export interface Buffet {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  price: number;
  duration: number;
  includes: string[];
  isAllMenu: boolean;
  notes: string | null;
  imageUrl: string | null;
  isPopular: boolean;
  sortOrder: number;
}

export interface MenuItemOption {
  id: string;
  name: string;
  type: "food" | "drink";
}

export interface CategoryOption {
  id: string;
  name: string;
  type: "food" | "drink";
}

export type BuffetFormData = {
  name: string;
  slug: string;
  description: string;
  price: string;
  duration: string;
  includes: string;
  isAllMenu: boolean;
  notes: string;
  imageUrl: string;
  isPopular: boolean;
  position: string;
};

export const emptyBuffetForm: BuffetFormData = {
  name: "",
  slug: "",
  description: "",
  price: "",
  duration: "",
  includes: "",
  isAllMenu: false,
  notes: "",
  imageUrl: "",
  isPopular: false,
  position: "",
};
