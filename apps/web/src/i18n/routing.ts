import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["ja", "en", "zh", "zh-TW", "ko", "th", "vi"],
  defaultLocale: "ja",
});
