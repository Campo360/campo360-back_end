export async function captureError(operation: () => Promise<unknown>): Promise<Error | null> {
  try {
    await operation()
    return null
  } catch (caught) {
    return caught as Error
  }
}
