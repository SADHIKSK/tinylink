import type { GetServerSideProps } from 'next';
import { query } from '../lib/db';

export const getServerSideProps: GetServerSideProps = async (ctx) => {
    const p = ctx.params?.code;
    const code = typeof p === 'string' ? p : '';

    if (!code) {
        return { notFound: true };
    }

    try {
        const result = await query(
            'UPDATE links SET click_count = click_count + 1, last_clicked_at = NOW() WHERE code = $1 RETURNING original_url',
            [code]
        );

        if (result.rows.length === 0) {
            return { notFound: true };
        }

        const dest = result.rows[0].original_url;

        return {
            redirect: {
                destination: dest,
                permanent: false, // 302
            },
        };
    } catch (e) {
        console.error(e);
        return { notFound: true };
    }
};

export default function RedirectPage() {
    return null;
}