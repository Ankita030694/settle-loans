/**
 * GET /api/app/v1/config
 * The settings the phone app asks for when it opens: office numbers, fees text, the ₹3 lakh rule and so on.
 */

import { answer, getAppStore, reply } from "@/lib/app-request/http";
import { getSettings } from "@/lib/app-request/service";

export const dynamic = "force-dynamic";

export function GET() {
  return answer(async () => {
    const config = await getSettings(getAppStore);
    // The same for everybody, so it may be kept for a minute.
    return reply({ config }, 200, { "Cache-Control": "public, max-age=60, s-maxage=60" });
  });
}
