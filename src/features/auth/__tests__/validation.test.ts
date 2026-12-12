import { loginSchema, registerSchema } from '../validation';

describe('loginSchema', () => {
  it('accepts a valid email and password', () => {
    const result = loginSchema.safeParse({ email: 'chef@example.com', password: 'secret123' });
    expect(result.success).toBe(true);
  });

  it('rejects an invalid email', () => {
    const result = loginSchema.safeParse({ email: 'not-an-email', password: 'secret123' });
    expect(result.success).toBe(false);
  });

  it('rejects a password shorter than 6 characters', () => {
    const result = loginSchema.safeParse({ email: 'chef@example.com', password: '123' });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].message).toMatch(/at least 6/i);
    }
  });
});

describe('registerSchema', () => {
  const base = {
    firstName: 'Emily',
    email: 'emily@example.com',
    password: 'secret123',
    confirmPassword: 'secret123',
  };

  it('accepts matching passwords and a valid email', () => {
    expect(registerSchema.safeParse(base).success).toBe(true);
  });

  it('rejects mismatched passwords', () => {
    const result = registerSchema.safeParse({ ...base, confirmPassword: 'different' });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues.some((i) => /do not match/i.test(i.message))).toBe(true);
    }
  });

  it('rejects a missing first name', () => {
    const result = registerSchema.safeParse({ ...base, firstName: '' });
    expect(result.success).toBe(false);
  });
});
