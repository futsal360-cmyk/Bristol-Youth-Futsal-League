const productionHost = "bristol-youth-futsal-league.vercel.app";

export function siteOrigin() {
  const host = process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL || productionHost;
  return `https://${host}`;
}
