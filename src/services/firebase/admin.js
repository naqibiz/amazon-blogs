import crypto from "crypto";

function getServiceAccountConfig() {
  const rawJson = process.env.FIREBASE_SERVICE_ACCOUNT_KEY;
  if (rawJson) {
    try {
      const parsed = JSON.parse(rawJson);
      if (parsed.project_id && parsed.client_email && parsed.private_key) {
        return {
          projectId: parsed.project_id,
          clientEmail: parsed.client_email,
          privateKey: parsed.private_key.replace(/\\n/g, "\n"),
        };
      }
    } catch (err) {
      console.error("Invalid FIREBASE_SERVICE_ACCOUNT_KEY JSON:", err);
    }
  }

  const projectId =
    process.env.FIREBASE_PROJECT_ID ||
    process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  const privateKey = process.env.FIREBASE_PRIVATE_KEY;

  if (projectId && clientEmail && privateKey) {
    return {
      projectId,
      clientEmail,
      privateKey: privateKey.replace(/\\n/g, "\n"),
    };
  }

  return null;
}

function base64UrlEncode(input) {
  const buf = Buffer.isBuffer(input) ? input : Buffer.from(input);
  return buf
    .toString("base64")
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");
}

async function getGoogleAccessToken({ clientEmail, privateKey }) {
  const now = Math.floor(Date.now() / 1000);
  const header = base64UrlEncode(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const payload = base64UrlEncode(
    JSON.stringify({
      iss: clientEmail,
      scope: "https://www.googleapis.com/auth/identitytoolkit",
      aud: "https://oauth2.googleapis.com/token",
      iat: now,
      exp: now + 3600,
    })
  );

  const unsignedJwt = `${header}.${payload}`;
  const signer = crypto.createSign("RSA-SHA256");
  signer.update(unsignedJwt);
  const signature = base64UrlEncode(signer.sign(privateKey));
  const assertion = `${unsignedJwt}.${signature}`;

  const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion,
    }),
  });

  const tokenData = await tokenRes.json();
  if (!tokenRes.ok || !tokenData?.access_token) {
    throw new Error(
      tokenData?.error_description ||
        tokenData?.error ||
        "Failed to obtain Google OAuth access token."
    );
  }

  return tokenData.access_token;
}

export async function generatePasswordResetOobCode(email) {
  const config = getServiceAccountConfig();
  if (!config) {
    return {
      oobCode: null,
      fallback: true,
      error: "Firebase Admin credentials are not configured.",
      status: 503,
    };
  }

  const accessToken = await getGoogleAccessToken(config);

  const res = await fetch(
    `https://identitytoolkit.googleapis.com/v1/projects/${config.projectId}/accounts:sendOobCode`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        requestType: "PASSWORD_RESET",
        email: email.trim(),
        returnOobLink: true,
      }),
    }
  );

  const data = await res.json();
  if (!res.ok) {
    const errMsg = data?.error?.message || "";
    if (errMsg.includes("EMAIL_NOT_FOUND")) {
      return {
        oobCode: null,
        error: "No account found with this email address.",
        status: 404,
      };
    }
    if (errMsg.includes("INVALID_EMAIL")) {
      return {
        oobCode: null,
        error: "Please enter a valid email address.",
        status: 400,
      };
    }
    throw new Error(errMsg || "Could not generate password reset link.");
  }

  const oobCode = data?.oobLink
    ? new URL(data.oobLink).searchParams.get("oobCode")
    : null;

  if (!oobCode) {
    throw new Error("Failed to extract reset code.");
  }

  return { oobCode, status: 200 };
}
