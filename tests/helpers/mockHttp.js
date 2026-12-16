import { vi } from "vitest";

/**
 * Create a lightweight Express-compatible request object for controller/middleware unit tests.
 */
export function createMockReq(overrides = {}) {
  return {
    body: {},
    params: {},
    query: {},
    headers: {},
    user: undefined,
    ...overrides,
  };
}

/**
 * Create a lightweight Express-compatible response object with chainable status/json spies.
 */
export function createMockRes() {
  const res = {
    statusCode: 200,
    body: undefined,
    status: vi.fn(),
    json: vi.fn(),
  };

  res.status.mockImplementation((code) => {
    res.statusCode = code;
    return res;
  });

  res.json.mockImplementation((data) => {
    res.body = data;
    return res;
  });

  return res;
}

export function createMockNext() {
  return vi.fn();
}
