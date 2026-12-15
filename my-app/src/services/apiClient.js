const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL ||
  (import.meta.env.DEV ? "http://localhost:5000/api" : "")
).replace(/\/$/, "");

const getApiUrl = (path) => {
  if (!API_BASE_URL) {
    throw new Error(
      "The production API URL is not configured. Set VITE_API_BASE_URL to your backend URL ending in /api."
    );
  }
  return `${API_BASE_URL}${path}`;
};

const requestApi = async (path, options = {}) => {
  const headers = {
    Accept: "application/json",
    ...options.headers,
  };
  const token = localStorage.getItem("token");
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let response;
  try {
    response = await fetch(getApiUrl(path), {
      ...options,
      headers,
      credentials: "include",
    });
  } catch (error) {
    const apiUrl = getApiUrl(path);
    throw new Error(
      `Cannot connect to the API at ${apiUrl}. Start the backend server and try again.`
    );
  }

  let payload;
  try {
    payload = await response.json();
  } catch {
    throw new Error(`The API returned an invalid response (${response.status}).`);
  }

  if (!response.ok || payload?.success === false) {
    throw new Error(
      payload?.message || `API request failed with status ${response.status}.`
    );
  }

  return payload;
};

export const getApiData = async (path) => {
  const payload = await requestApi(path);
  return payload?.data;
};

export const postApiData = (path, data) =>
  requestApi(path, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });

export const patchApiData = (path, data) =>
  requestApi(path, {
    method: "PATCH",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });

export const deleteApiData = (path) =>
  requestApi(path, { method: "DELETE" });

export const uploadApiData = (path, formData) =>
  requestApi(path, {
    method: "POST",
    body: formData,
  });

export const getApiFile = async (path) => {
  const headers = { Accept: "application/pdf, application/octet-stream" };
  const token = localStorage.getItem("token");
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(getApiUrl(path), {
    headers,
    credentials: "include",
  });
  if (!response.ok) {
    let message = `Could not download the file (status ${response.status}).`;
    try {
      const payload = await response.json();
      message = payload?.message || message;
    } catch {
      // The response may be a non-JSON server error.
    }
    throw new Error(message);
  }

  return response.blob();
};

export const downloadApiFile = async (path, fileName) => {
  const file = await getApiFile(path);
  const url = URL.createObjectURL(file);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName || "academic-result.pdf";
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
};
