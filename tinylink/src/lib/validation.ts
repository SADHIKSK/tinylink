import { z } from 'zod';

export const createLinkSchema = z.object({
    url: z.string().url(),
    code: z.string().regex(/^[A-Za-z0-9]{6,8}$/).optional(),
});