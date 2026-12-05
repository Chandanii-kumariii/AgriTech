const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

export async function apiRequest(endpoint, options = {}) {
  const isFormData = options.body instanceof FormData;
  const headers = isFormData
    ? { ...options.headers }
    : {
        'Content-Type': 'application/json',
        ...options.headers,
      };

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || `Request failed with status ${response.status}`);
  }

  return data;
}

export function checkBackendHealth() {
  return apiRequest('/health');
}

export function fetchBiharDistricts(signal) {
  return apiRequest('/weather/districts', { signal });
}

export function fetchWeatherRisk(districtId, language = 'en', signal) {
  const params = new URLSearchParams({ district: districtId, lang: language });
  return apiRequest(`/weather/risk?${params.toString()}`, { signal });
}

export function analyzeCropHealth(
  { imageFile, cropName, symptoms, district, language = 'en' },
  signal
) {
  const formData = new FormData();
  formData.append('image', imageFile);
  formData.append('cropName', cropName);
  formData.append('language', language);
  if (symptoms) formData.append('symptoms', symptoms);
  if (district) formData.append('district', district);

  return apiRequest('/crop-health/analyze', {
    method: 'POST',
    body: formData,
    signal,
  });
}

export function askFarmAdvisor(payload, signal) {
  return apiRequest('/advisor/ask', {
    method: 'POST',
    body: JSON.stringify(payload),
    signal,
  });
}

export function generateActionPlan(payload, signal) {
  return apiRequest('/planner/generate', {
    method: 'POST',
    body: JSON.stringify(payload),
    signal,
  });
}
