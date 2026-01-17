export function validateGameCode(code: string): boolean {
  return /^[A-Z0-9]{6}$/.test(code);
}

export function validatePlayerName(name: string): boolean {
  return name.trim().length >= 1 && name.trim().length <= 20;
}

export function sanitizeInput(input: string): string {
  return input.trim().replace(/[<>]/g, '');
}
