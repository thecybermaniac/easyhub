export const ServerFunction = <T, A extends any[]>(
  fn: (...args: A) => Promise<T>,
) => {
  return async (...args: A): Promise<Result> => {
    try {
      const response = await fn(...args);
      return { success: true, data: response };
    } catch (error: any) {
      return { success: false, data: error.message };
    }
  };
};
