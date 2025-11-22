import type { NextApiRequest, NextApiResponse } from 'next';
import { query } from '../../../lib/db';
import { createLinkSchema } from '../../../lib/validation';

function randomCode(): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    const len = Math.floor(Math.random() * 3) + 6; // 6–8
    let out = '';
    for (let i = 0; i < len; i++) {
        out += chars[Math.floor(Math.random() * chars.length)];
    }
    return out;
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
    if (req.method === 'POST') {
        const parsed = createLinkSchema.safeParse(req.body);
        if (!parsed.success) {
            return res.status(400).json({ error: 'Invalid input', details: parsed.error.flatten() });
        }

        let { url, code } = parsed.data;

        // Generate code if not provided
        if (!code) {
            for (let i = 0; i < 10; i++) {
                const candidate = randomCode();
                const existing = await query('SELECT code FROM links WHERE code = $1', [candidate]);
                if (existing.rows.length === 0) {
                    code = candidate;
                    break;
                }
            }
            if (!code) {
                return res.status(500).json({ error: 'Failed to generate code' });
            }
        }

        // Check uniqueness (required by spec)
        const dupe = await query('SELECT code FROM links WHERE code = $1', [code]);
        if (dupe.rows.length > 0) {
            return res.status(409).json({ error: 'Code already exists' });
        }

        await query('INSERT INTO links (code, original_url) VALUES ($1, $2)', [code, url]);

        return res.status(201).json({ code, url });
    }

    if (req.method === 'GET') {
        const result = await query(
            'SELECT code, original_url, click_count, last_clicked_at, created_at FROM links ORDER BY created_at DESC'
        );
        return res.status(200).json(result.rows);
    }

    res.setHeader('Allow', 'GET,POST');
    return res.status(405).end();
}