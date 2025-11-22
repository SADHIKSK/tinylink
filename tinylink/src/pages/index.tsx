import { useEffect, useState } from 'react';

interface Link {
    code: string;
    original_url: string;
    click_count: number;
    last_clicked_at: string | null;
    created_at: string;
}

export default function Home() {
    const [links, setLinks] = useState<Link[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const [url, setUrl] = useState('');
    const [code, setCode] = useState('');
    const [creating, setCreating] = useState(false);

    const [filter, setFilter] = useState('');
    const [sort, setSort] = useState<'created' | 'clicks'>('created');

    function load() {
        setLoading(true);
        setError(null);
        fetch('/api/links')
            .then((r) => r.json())
            .then((json) => setLinks(json))
            .catch((e: Error) => setError(e.message))
            .finally(() => setLoading(false));
    }

    useEffect(() => {
        load();
    }, []);

    async function handleCreate(e: React.FormEvent) {
        e.preventDefault();
        if (!url) return;

        if (code && !/^[A-Za-z0-9]{6,8}$/.test(code)) {
            alert('Code must match [A-Za-z0-9]{6,8}');
            return;
        }

        setCreating(true);
        try {
            const res = await fetch('/api/links', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ url, code: code || undefined }),
            });

            if (res.status === 409) {
                alert('Code already exists');
            } else if (!res.ok) {
                const body = await res.json().catch(() => ({}));
                alert('Error creating link: ' + (body.error || res.statusText));
            } else {
                setUrl('');
                setCode('');
                load();
            }
        } finally {
            setCreating(false);
        }
    }

    async function handleDelete(c: string) {
        if (!confirm(`Delete link ${c}?`)) return;
        const res = await fetch(`/api/links/${c}`, { method: 'DELETE' });
        if (res.status === 204) {
            load();
        } else {
            alert('Delete failed');
        }
    }

    function handleCopy(shortCode: string) {
        const origin = typeof window !== 'undefined' ? window.location.origin : '';
        const full = origin + '/' + shortCode;
        navigator.clipboard.writeText(full);
        alert('Copied: ' + full);
    }

    const filtered = links.filter(
        (l) =>
            l.code.toLowerCase().includes(filter.toLowerCase()) ||
            l.original_url.toLowerCase().includes(filter.toLowerCase())
    );

    const sorted = [...filtered].sort((a, b) => {
        if (sort === 'created') {
            return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
        }
        return b.click_count - a.click_count;
    });

    return (
        <div style={{ padding: '1rem', maxWidth: '1000px', margin: '0 auto' }}>
            <header style={{ marginBottom: '1rem' }}>
                <h1>TinyLink Dashboard</h1>
                <p style={{ color: '#555' }}>
                    Shorten URLs, view stats, and manage your links.
                </p>
            </header>

            <section
                style={{
                    marginBottom: '1rem',
                    padding: '1rem',
                    border: '1px solid #ddd',
                    borderRadius: '4px',
                    background: '#fff',
                }}
            >
                <h2>Add new link</h2>
                <form
                    onSubmit={handleCreate}
                    style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginTop: '0.5rem' }}
                >
                    <div style={{ flex: '1 1 260px', minWidth: '260px' }}>
                        <input
                            type="url"
                            required
                            placeholder="https://example.com/very/long/url"
                            value={url}
                            onChange={(e) => setUrl(e.target.value)}
                            style={{
                                width: '100%',
                                padding: '0.5rem',
                                borderRadius: '4px',
                                border: '1px solid #ccc',
                            }}
                        />
                        <small>Target URL (required)</small>
                    </div>
                    <div style={{ width: '220px' }}>
                        <input
                            type="text"
                            placeholder="Optional custom code (6-8 chars)"
                            value={code}
                            onChange={(e) => setCode(e.target.value)}
                            style={{
                                width: '100%',
                                padding: '0.5rem',
                                borderRadius: '4px',
                                border: '1px solid #ccc',
                            }}
                        />
                        <small>Letters and numbers only</small>
                    </div>
                    <button
                        type="submit"
                        disabled={creating}
                        style={{
                            padding: '0.6rem 1rem',
                            borderRadius: '4px',
                            border: 'none',
                            background: creating ? '#888' : '#0070f3',
                            color: 'white',
                            cursor: creating ? 'default' : 'pointer',
                            height: 'fit-content',
                        }}
                    >
                        {creating ? 'Creating...' : 'Create'}
                    </button>
                </form>
            </section>

            <section>
                <div
                    style={{
                        marginBottom: '0.5rem',
                        display: 'flex',
                        flexWrap: 'wrap',
                        gap: '0.5rem',
                        alignItems: 'center',
                    }}
                >
                    <input
                        placeholder="Filter by code or URL"
                        value={filter}
                        onChange={(e) => setFilter(e.target.value)}
                        style={{
                            padding: '0.4rem',
                            borderRadius: '4px',
                            border: '1px solid #ccc',
                            flex: '1 1 200px',
                            minWidth: '200px',
                        }}
                    />
                    <select
                        value={sort}
                        onChange={(e) => setSort(e.target.value as 'created' | 'clicks')}
                        style={{ padding: '0.4rem', borderRadius: '4px', border: '1px solid #ccc' }}
                    >
                        <option value="created">Sort: Newest</option>
                        <option value="clicks">Sort: Most Clicks</option>
                    </select>
                </div>

                {loading && <p>Loading links...</p>}
                {error && <p style={{ color: 'red' }}>Error: {error}</p>}
                {!loading && sorted.length === 0 && <p>No links yet. Add one above.</p>}

                {!loading && sorted.length > 0 && (
                    <div style={{ overflowX: 'auto' }}>
                        <table
                            style={{
                                width: '100%',
                                borderCollapse: 'collapse',
                                background: '#fff',
                            }}
                        >
                            <thead>
                            <tr>
                                <th style={{ textAlign: 'left', padding: '0.5rem', borderBottom: '1px solid #ddd' }}>
                                    Short code
                                </th>
                                <th style={{ textAlign: 'left', padding: '0.5rem', borderBottom: '1px solid #ddd' }}>
                                    Target URL
                                </th>
                                <th style={{ padding: '0.5rem', borderBottom: '1px solid #ddd' }}>Total clicks</th>
                                <th style={{ padding: '0.5rem', borderBottom: '1px solid #ddd' }}>Last clicked</th>
                                <th style={{ padding: '0.5rem', borderBottom: '1px solid #ddd' }}>Actions</th>
                            </tr>
                            </thead>
                            <tbody>
                            {sorted.map((l) => (
                                <tr key={l.code}>
                                    <td style={{ padding: '0.5rem', borderBottom: '1px solid #eee' }}>
                                        <a href={`/${l.code}`} target="_blank" rel="noreferrer">
                                            {l.code}
                                        </a>
                                        {' | '}
                                        <a href={`/code/${l.code}`}>Stats</a>
                                    </td>
                                    <td
                                        style={{
                                            padding: '0.5rem',
                                            maxWidth: '320px',
                                            overflow: 'hidden',
                                            textOverflow: 'ellipsis',
                                            whiteSpace: 'nowrap',
                                            borderBottom: '1px solid #eee',
                                        }}
                                        title={l.original_url}
                                    >
                                        <a href={l.original_url} target="_blank" rel="noreferrer">
                                            {l.original_url}
                                        </a>
                                    </td>
                                    <td style={{ padding: '0.5rem', textAlign: 'center', borderBottom: '1px solid #eee' }}>
                                        {l.click_count}
                                    </td>
                                    <td style={{ padding: '0.5rem', textAlign: 'center', borderBottom: '1px solid #eee' }}>
                                        {l.last_clicked_at
                                            ? new Date(l.last_clicked_at).toLocaleString()
                                            : 'Never'}
                                    </td>
                                    <td style={{ padding: '0.5rem', borderBottom: '1px solid #eee' }}>
                                        <button
                                            type="button"
                                            onClick={() => handleCopy(l.code)}
                                            style={{
                                                marginRight: '0.3rem',
                                                padding: '0.3rem 0.5rem',
                                                borderRadius: '3px',
                                                border: '1px solid #0070f3',
                                                background: '#fff',
                                                color: '#0070f3',
                                                cursor: 'pointer',
                                            }}
                                        >
                                            Copy
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => handleDelete(l.code)}
                                            style={{
                                                padding: '0.3rem 0.5rem',
                                                borderRadius: '3px',
                                                border: '1px solid #e00',
                                                background: '#fff',
                                                color: '#e00',
                                                cursor: 'pointer',
                                            }}
                                        >
                                            Delete
                                        </button>
                                    </td>
                                </tr>
                            ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>

            <footer style={{ marginTop: '2rem', fontSize: '0.85rem', color: '#777' }}>
                <hr />
                <p>TinyLink take‑home assignment · Simple, responsive layout</p>
            </footer>
        </div>
    );
}