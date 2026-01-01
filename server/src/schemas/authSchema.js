const { z } = require('zod');

exports.registerSchema = z.object({
    body: z.object({
        name: z.string().min(2, 'Name must be at least 2 characters'),
        email: z.string().email('Please provide a valid email'),
        password: z.string().min(6, 'Password must be at least 6 characters'),
        role: z.enum(['user', 'admin']).optional(),
    }),
});

exports.loginSchema = z.object({
    body: z.object({
        email: z.string().email(),
        password: z.string().min(1, 'Password is required'),
    }),
});

exports.refreshSchema = z.object({
    body: z.object({
        refreshToken: z.string().min(1, 'Refresh token is required'),
    }),
});
