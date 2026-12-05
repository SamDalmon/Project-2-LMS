const client = {
  get: vi.fn(),
  post: vi.fn(),
  put: vi.fn(),
  delete: vi.fn(),
  interceptors: {
    request: { use: vi.fn() },
    response: { use: vi.fn() },
  },
};

const mockAxios = {
  ...client,
  create: vi.fn(() => client),
  isCancel: vi.fn(),
  isAxiosError: vi.fn(),
};

export default mockAxios;
