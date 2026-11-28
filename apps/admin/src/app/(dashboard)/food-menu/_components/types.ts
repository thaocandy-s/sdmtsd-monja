export interface Food {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  price: number;
  imageUrl: string | null;
  isPopular: boolean;
  isRecommended: boolean;
  sortOrder: number;
  category: { id: string; name: string };
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  sortOrder?: number;
  isActive?: boolean;
  _count?: { foods: number };
}

export type FormData = {
  name: string;
  slug: string;
  description: string;
  price: string;
  categoryId: string;
  imageUrl: string;
  isPopular: boolean;
  isRecommended: boolean;
  position: string;
};

export type CategoryFormData = {
  name: string;
  slug: string;
  description: string;
  position: string;
};

export const emptyForm: FormData = {
  name: "",
  slug: "",
  description: "",
  price: "",
  categoryId: "",
  imageUrl: "",
  isPopular: false,
  isRecommended: false,
  position: "",
};

export const emptyCategoryForm: CategoryFormData = {
  name: "",
  slug: "",
  description: "",
  position: "",
};

import { toSlug } from "@resto-hub/utils";

export { toSlug };
