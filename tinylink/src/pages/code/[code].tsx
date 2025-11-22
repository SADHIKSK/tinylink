import { useEffect, useState } from 'react';

interface Link {
    code: string;
    original_url: string;
    click_count: number;
    last_clicked_at: string | null;
    created_at: string;
}

export default function CodeStats() {
    const [data, setData] = useState<Link | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const code =
        typeof window !== 'undefined'
            ? window.location.pathname.split('/').filter(Boolean).pop() || ''
            : '';

    useEffect(() => {
        if (!code) return;

        setLoading(true);
        setError(null);

        fetch(`/api/links/${code}`)
            .then((r) => {
                if (r.status === 404) throw new Error('Not found');
                return r.json();
            })
            .then((json) => setData(json))
            .catch((e: Error) => setError(e.message))
            .finally(() => setLoading(false));
    }, [code]);

    if (loading) return <p style={{ padding: '1rem' }}>Loading...</p>;
    if (error) return <p style={{ padding: '1rem', color: 'red' }}>Error: {error}</p>;
    if (!data) return <p style={{ padding: '1rem' }}>No data</p>;

    return (
        <div style={{ padding: '1rem', maxWidth: '800px', margin: '0 auto' }}>
            <h1>Stats for {data.code}</h1>
            <p>
                Original URL:{' '}
                <a href={data.original_url} target="_blank" rel="noreferrer">
                    {data.original_url}
                </a>
            </p>
            <p>Total clicks: {data.click_count}</p>
            <p>
                Last clicked:{' '}
                {data.last_clicked_at ? new Date(data.last_clicked_at).toLocaleString() : 'Never'}
            </p>
            <p>Created: {new Date(data.created_at).toLocaleString()}</p>
        </div>
    );
}