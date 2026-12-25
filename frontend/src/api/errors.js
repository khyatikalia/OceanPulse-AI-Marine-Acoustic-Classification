// A single, typed error shape for every failure mode the API layer can
// surface, so UI components can branch on `error.type` instead of parsing
// strings.
export const API_ERROR_TYPES = {
  NETWORK: 'network',
  TIMEOUT: 'timeout',
  HTTP: 'http',
  INVALID_RESPONSE: 'invalid_response',
  ABORTED: 'aborted',
};

export class ApiError extends Error {
  constructor(message, { type, status = null, detail = null } = {}) {
    super(message);
    this.name = 'ApiError';
    this.type = type;
    this.status = status;
    this.detail = detail;
  }
}
