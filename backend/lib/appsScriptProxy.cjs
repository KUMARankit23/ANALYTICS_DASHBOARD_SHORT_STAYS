async function fetchAppsScriptData(action, parameters = {}) {
  const appsScriptUrl = process.env.APPS_SCRIPT_URL;
  const appsScriptToken = process.env.APPS_SCRIPT_TOKEN;

  if (!appsScriptUrl || !appsScriptToken) {
    throw new Error('Apps Script API configuration is missing.');
  }

  const url = new URL(appsScriptUrl);
  url.searchParams.set('action', action);
  url.searchParams.set('token', appsScriptToken);

  for (const [key, value] of Object.entries(parameters)) {
    if (value !== undefined && value !== null && value !== '') {
      url.searchParams.set(key, String(value));
    }
  }

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Apps Script request failed with status ${response.status}.`);
  }

  const result = await response.json();
  if (!result || result.ok !== true) {
    throw new Error('Apps Script returned an unsuccessful response.');
  }

  return result.data;
}

module.exports = { fetchAppsScriptData };
