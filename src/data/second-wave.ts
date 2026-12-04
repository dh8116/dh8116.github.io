// "The Second Wave", a long essay in chapters. The text lives in
// second-wave.json so /admin/essay can edit it, publish it and record the X
// posts through the GitHub API; types and the X page layout are in lib/essay.

import raw from "./second-wave.json";
import type { Essay } from "@/lib/essay";

export * from "@/lib/essay";

export const essay: Essay = raw;
