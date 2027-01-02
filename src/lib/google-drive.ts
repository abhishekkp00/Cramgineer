import { getVercelOidcToken } from "@vercel/oidc";

let cachedAccessToken: { token: string; expiresAt: number } | null = null;

async function getGoogleDriveAccessToken(): Promise<string> {
  if (cachedAccessToken && cachedAccessToken.expiresAt > Date.now() + 60_000) {
    return cachedAccessToken.token;
  }

  const projectNumber = process.env.GCP_PROJECT_NUMBER;
  const serviceAccountEmail = process.env.GCP_SERVICE_ACCOUNT_EMAIL;
  const poolId = process.env.GCP_WORKLOAD_IDENTITY_POOL_ID;
  const providerId = process.env.GCP_WORKLOAD_IDENTITY_POOL_PROVIDER_ID;
  const audience = process.env.GCP_AUDIENCE;

  if (!projectNumber || !serviceAccountEmail || !poolId || !providerId || !audience) {
    throw new Error("Google Cloud Workload Identity Federation environment variables are incomplete.");
  }

  const expectedAudience =
    `https://iam.googleapis.com/projects/${projectNumber}/locations/global/workloadIdentityPools/${poolId}/providers/${providerId}`;
  if (audience !== expectedAudience) {
    throw new Error("GCP_AUDIENCE does not match the configured Workload Identity Pool provider.");
  }

  // Exchange Vercel's short-lived OIDC token for a Google STS federated token.
  const subjectToken = await getVercelOidcToken({ audience });
  const stsResponse = await fetch("https://sts.googleapis.com/v1/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:token-exchange",
      audience: expectedAudience.replace("https://", "//"),
      scope: "https://www.googleapis.com/auth/cloud-platform",
      requested_token_type: "urn:ietf:params:oauth:token-type:access_token",
      subject_token_type: "urn:ietf:params:oauth:token-type:jwt",
      subject_token: subjectToken,
    }),
    cache: "no-store",
  });

  if (!stsResponse.ok) {
    const details = await stsResponse.text().catch(() => "");
    console.error("Google STS token exchange failed:", stsResponse.status, details.slice(0, 500));
    throw new Error("Google Cloud rejected the Vercel identity token.");
  }

  const stsData = (await stsResponse.json()) as { access_token?: string; expires_in?: number };
  if (!stsData.access_token) throw new Error("Google STS did not return an access token.");

  // Impersonate the dedicated Drive service account using the federated token.
  const impersonationResponse = await fetch(
    `https://iamcredentials.googleapis.com/v1/projects/-/serviceAccounts/${encodeURIComponent(serviceAccountEmail)}:generateAccessToken`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${stsData.access_token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        scope: ["https://www.googleapis.com/auth/drive.readonly"],
        lifetime: "3600s",
      }),
      cache: "no-store",
    }
  );

  if (!impersonationResponse.ok) {
    const details = await impersonationResponse.text().catch(() => "");
    console.error("Google service-account impersonation failed:", impersonationResponse.status, details.slice(0, 500));
    throw new Error("Google Cloud could not issue Drive access for the service account.");
  }

  const impersonationData = (await impersonationResponse.json()) as {
    accessToken?: string;
    expireTime?: string;
  };
  if (!impersonationData.accessToken) {
    throw new Error("Google Cloud did not return a service-account access token.");
  }

  cachedAccessToken = {
    token: impersonationData.accessToken,
    expiresAt: impersonationData.expireTime
      ? new Date(impersonationData.expireTime).getTime()
      : Date.now() + 3_500_000,
  };

  return impersonationData.accessToken;
}

export async function downloadPrivateDrivePdf(fileId: string) {
  const accessToken = await getGoogleDriveAccessToken();
  const response = await fetch(
    `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(fileId)}?alt=media`,
    {
      headers: { Authorization: `Bearer ${accessToken}` },
      cache: "no-store",
    }
  );

  if (!response.ok || !response.body) {
    const message = await response.text().catch(() => "");
    console.error("Google Drive API error:", response.status, message.slice(0, 500));
    throw new Error(`Google Drive download failed with status ${response.status}.`);
  }

  return response;
}
