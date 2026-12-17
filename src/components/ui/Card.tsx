import type { ElementType, HTMLAttributes, ReactNode } from 'react';
import { cn } from '../../lib/utils';

interface CardProps extends HTMLAttributes<HTMLElement> {
    as?: ElementType;
    /** Adds hover feedback; use for cards that are (or contain) a link. */
    interactive?: boolean;
    children: ReactNode;
}

/** Standard surface: white, thin border, modest radius and shadow. */
const Card = ({ as: Tag = 'div', interactive = false, className, children, ...rest }: CardProps) => (
    <Tag
        className={cn(
            'rounded-2xl border border-slate-200 bg-white p-6 shadow-sm',
            interactive && 'transition-shadow hover:shadow-md focus-within:shadow-md',
            className,
        )}
        {...rest}
    >
        {children}
    </Tag>
);
export default Card;
