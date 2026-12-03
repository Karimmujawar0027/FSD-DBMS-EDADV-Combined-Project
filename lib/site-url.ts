export function getSiteUrl(): URL {
  const explicitUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (explicitUrl) {
    return new URL(
      explicitUrl.startsWith("http") ? explicitUrl : `https://${explicitUrl}`
    );
  }

  const vercelProdUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (vercelProdUrl) {
    return new URL(`https://${vercelProdUrl}`);
  }

  const vercelPreviewUrl = process.env.VERCEL_URL?.trim();
  if (vercelPreviewUrl) {
    return new URL(`https://${vercelPreviewUrl}`);
  }

  return new URL("http://localhost:3000");
}
