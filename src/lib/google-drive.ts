import { ExternalAccountClient } from "google-auth-library";
import { getVercelOidcToken } from "@vercel/oidc";

let cachedClient: ExternalAccountClient | null = null;

function getGoogleAuthClient() {
  if (cachedClient) return cachedClient;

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

  const client = ExternalAccountClient.fromJSON({
    type: "external_account",
    audience,
    subject_token_type: "urn:ietf:params:oauth:token-type:jwt",
    token_url: "https://sts.googleapis.com/v1/token",
    service_account_impersonation_url:
      `https://iamcredentials.googleapis.com/v1/projects/-/serviceAccounts/${serviceAccountEmail}:generateAccessToken`,
    subject_token_supplier: {
      getSubjectToken: () => getVercelOidcToken({ audience }),
    },
  });

  if (!client) throw new Error("Could not initialize Google Cloud federated credentials.");
  cachedClient = client;
  return client;
}

export async function downloadPrivateDrivePdf(fileId: string) {
  const client = getGoogleAuthClient();
  const accessToken = await client.getAccessToken();
  if (!accessToken.token) throw new Error("Google Cloud did not issue an access token.");

  const response = await fetch(
    `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(fileId)}?alt=media`,
    {
      headers: { Authorization: `Bearer ${accessToken.token}` },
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
