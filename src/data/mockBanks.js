const mockBankModules = import.meta.glob('./mocks/*.json');

export const loadMockBank = async (questionBankKey) => {
  const loader = mockBankModules[`./mocks/${questionBankKey}.json`];

  if (!loader) {
    throw new Error(`Unknown question bank: ${questionBankKey}`);
  }

  const module = await loader();
  return module.default;
};

export const hasMockBank = (questionBankKey) => Boolean(mockBankModules[`./mocks/${questionBankKey}.json`]);
