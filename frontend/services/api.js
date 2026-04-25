function resolveApiUrl() {
  const fallbackUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

  if (typeof window === "undefined") {
    return fallbackUrl;
  }

  const currentHostname = window.location.hostname;
  const currentProtocol = window.location.protocol;
  const backendPort = process.env.NEXT_PUBLIC_API_PORT || "5000";
  const localHosts = new Set(["localhost", "127.0.0.1", "0.0.0.0"]);

  try {
    const parsed = new URL(fallbackUrl);
    const envPointsToLocalMachine = localHosts.has(parsed.hostname);
    const clientIsRemoteDevice = !localHosts.has(currentHostname);

    if (envPointsToLocalMachine && clientIsRemoteDevice) {
      parsed.hostname = currentHostname;
      parsed.protocol = currentProtocol;
      parsed.port = parsed.port || backendPort;
      return parsed.toString().replace(/\/$/, "");
    }

    return parsed.toString().replace(/\/$/, "");
  } catch {
    return `${currentProtocol}//${currentHostname}:${backendPort}/api`;
  }
}

function getHeaders(token, isJson = true) {
  return {
    ...(isJson ? { "Content-Type": "application/json" } : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

async function request(path, options = {}) {
  const response = await fetch(`${resolveApiUrl()}${path}`, {
    ...options,
    headers: {
      ...getHeaders(options.token, options.isJson !== false),
      ...(options.headers || {}),
    },
    cache: "no-store",
  });

  let data = null;
  const contentType = response.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    data = await response.json();
  } else {
    data = await response.text();
  }

  if (!response.ok) {
    throw new Error(data?.message || "Something went wrong.");
  }

  return data;
}

export const api = {
  get: (path, token) => request(path, { method: "GET", token }),
  post: (path, body, token) => request(path, { method: "POST", body: JSON.stringify(body), token }),
  put: (path, body, token) => request(path, { method: "PUT", body: JSON.stringify(body), token }),
  delete: (path, token) => request(path, { method: "DELETE", token }),
  getUrl: (path) => `${resolveApiUrl()}${path}`,
};
