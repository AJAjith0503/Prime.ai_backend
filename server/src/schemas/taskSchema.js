const { z } = require('zod');

exports.createTaskSchema = z.object({
    body: z.object({
        title: z.string().min(1, 'Title is required').max(50),
        description: z.string().min(1, 'Description is required').max(500),
        status: z.enum(['pending', 'in-progress', 'completed']).optional(),
    }),
});

exports.updateTaskSchema = z.object({
    body: z.object({
        title: z.string().max(50).optional(),
        description: z.string().max(500).optional(),
        status: z.enum(['pending', 'in-progress', 'completed']).optional(),
    }),
    params: z.object({
        id: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid ID format')
    })
});
