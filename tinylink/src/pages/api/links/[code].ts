import type { NextApiRequest, NextApiResponse } from 'next';
import { query } from '../../../lib/db';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
    const raw = req.query.code;
    const code = typeof raw === 'string' ? raw : '';

    if (!code) {
        return res.status(400).json({ error: 'Invalid code' });
    }

    if (req.method === 'GET') {
        const result = await query(
            'SELECT code, original_url, click_count, last_clicked_at, created_at FROM links WHERE code = $1',
            [code]
        );
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Not found' });
        }
        return res.status(200).json(result.rows[0]);
    }

    if (req.method === 'DELETE') {
        const deleted = await query('DELETE FROM links WHERE code = $1 RETURNING code', [code]);
        if (deleted.rows.length === 0) {
            return res.status(404).json({ error: 'Not found' });
        }
        return res.status(204).end();
    }

    res.setHeader('Allow', 'GET,DELETE');
    return res.status(405).end();
}