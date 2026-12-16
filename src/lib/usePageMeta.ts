import { useEffect } from 'react';

/** Sets the document title and (optionally) the meta description for the current page. */
export function usePageMeta(title: string | undefined, description?: string) {
    useEffect(() => {
        if (title) document.title = title;
        if (description) {
            let tag = document.querySelector<HTMLMetaElement>('meta[name="description"]');
            if (!tag) {
                tag = document.createElement('meta');
                tag.name = 'description';
                document.head.appendChild(tag);
            }
            tag.content = description;
        }
    }, [title, description]);
}
