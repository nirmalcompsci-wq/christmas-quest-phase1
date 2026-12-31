exports.handler = async () => {
  const key = process.env.GOOGLE_MAPS_API_KEY;
  if (!key) return { statusCode: 503, headers: { "content-type": "application/json", "cache-control": "no-store" }, body: JSON.stringify({ error: "Google Maps key is not configured." }) };
  // Browser Maps keys are necessarily visible to clients. Restrict this key by HTTP referrer and API in Google Cloud.
  return { statusCode: 200, headers: { "content-type": "application/json", "cache-control": "no-store" }, body: JSON.stringify({ key }) };
};
