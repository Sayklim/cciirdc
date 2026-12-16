import { forwardRef } from 'react';
import { Link as RouterLink, type LinkProps } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { localize } from '../../lib/localePath';

/** Drop-in replacement for react-router's Link that keeps the visitor's language in the URL. */
export const Link = forwardRef<HTMLAnchorElement, LinkProps>(({ to, ...rest }, ref) => {
    const { i18n } = useTranslation();
    return <RouterLink ref={ref} to={typeof to === 'string' ? localize(to, i18n.language) : to} {...rest} />;
});
Link.displayName = 'LocalizedLink';

export default Link;
