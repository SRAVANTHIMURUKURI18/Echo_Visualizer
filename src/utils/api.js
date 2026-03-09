const API_BASE = 'http://localhost:5000/api';

/**
 * Fetch the list of available JSON files from the backend.
 * @returns {Promise<Array<{ name, size, uploadedAt }>>}
 */
export async function fetchFileList() {
  const res = await fetch(`${API_BASE}/files`);
  if (!res.ok) throw new Error('Failed to fetch file list');
  const { files } = await res.json();
  return files;
}

/**
 * Fetch the JSON data for a specific file.
 * @param {string} name  Filename
 * @returns {Promise<{ name: string, data: any }>}
 */
export async function fetchFileData(name) {
  const res = await fetch(`${API_BASE}/files/${encodeURIComponent(name)}`);
  if (!res.ok) throw new Error('Failed to fetch file data');
  return res.json();
}

/**
 * Upload / save a new JSON file to the backend.
 * @param {string} name
 * @param {any} data
 */
export async function uploadFile(name, data) {
  const res = await fetch(`${API_BASE}/files`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, data }),
  });
  if (!res.ok) throw new Error('Failed to upload file');
  return res.json();
}

/**
 * Delete a file from the backend.
 * @param {string} name
 */
export async function deleteFile(name) {
  const res = await fetch(`${API_BASE}/files/${encodeURIComponent(name)}`, {
    method: 'DELETE',
  });
  if (!res.ok) throw new Error('Failed to delete file');
  return res.json();
}
