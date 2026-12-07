import { createElement, useEffect, useState } from 'react';
import type { Profile } from './profile.model.js';

export function ProfilePage() {
    const [profile, setProfile] = useState<Profile | null>(null);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        async function loadProfile(): Promise<void> {
            try {
                const response = await fetch('/api/profiles');
                if (!response.ok) {
                    throw new Error(`Error HTTP ${response.status}`);
                }
                const data = (await response.json()) as Profile;
                setProfile(data);
            } catch (err: unknown) {
                const message =
                    err instanceof Error ? err.message : 'No se pudo cargar el perfil';
                setError(message);
            }
        }
        void loadProfile();
    }, []);

    if (error) {
        return createElement('p', { role: 'alert' }, error);
    }

    if (!profile) {
        return createElement('p', null, 'Cargando perfil profesional...');
    }

    return createElement(
        'section',
        { style: { maxWidth: '860px', margin: '0 auto', padding: '1.5rem' } },
        createElement('h1', null, profile.full_name),
        createElement('p', { style: { fontWeight: 600 } }, profile.headline),
        createElement('p', null, profile.bio),
        createElement(
            'div',
            { style: { display: 'flex', gap: '1rem', marginTop: '1rem' } },
            createElement('a', { href: `mailto:${profile.email}` }, profile.email),
            profile.github_url
                ? createElement(
                    'a',
                    { href: profile.github_url, target: '_blank', rel: 'noreferrer' },
                    'GitHub',
                )
                : null,
            profile.linkedin_url
                ? createElement(
                    'a',
                    { href: profile.linkedin_url, target: '_blank', rel: 'noreferrer' },
                    'LinkedIn',
                )
                : null,
        ),
    );
}