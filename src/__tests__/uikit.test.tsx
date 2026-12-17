import '@testing-library/jest-dom';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import { Skeleton, LoadingRegion } from '../components/ui/Skeleton';
import EmptyState from '../components/ui/EmptyState';
import Pagination, { pageWindow } from '../components/ui/Pagination';
import Table from '../components/ui/Table';
import Breadcrumb from '../components/ui/Breadcrumb';

const labels = { nav: 'Pagination', previous: 'Previous', next: 'Next', page: (n: number) => `Page ${n}` };

describe('Card and Badge', () => {
    it('renders the requested element and content', () => {
        render(<Card as="article" aria-label="News item">Body</Card>);
        expect(screen.getByRole('article', { name: 'News item' })).toHaveTextContent('Body');
    });
    it('shows its text label', () => {
        render(<Badge tone="warning">In review</Badge>);
        expect(screen.getByText('In review')).toBeInTheDocument();
    });
});

describe('Skeleton and EmptyState', () => {
    it('announces one loading message and hides placeholders', () => {
        const { container } = render(<LoadingRegion label="Loading news"><Skeleton className="h-4" /></LoadingRegion>);
        expect(screen.getByRole('status')).toHaveAttribute('aria-busy', 'true');
        expect(screen.getByText('Loading news')).toBeInTheDocument();
        expect(container.querySelector('[aria-hidden="true"]')).toBeInTheDocument();
    });
    it('explains an empty result and offers an action', () => {
        render(<EmptyState title="Nothing found" description="Try again" action={<button>Clear</button>} />);
        expect(screen.getByRole('status')).toHaveTextContent('Nothing found');
        expect(screen.getByRole('button', { name: 'Clear' })).toBeInTheDocument();
    });
});

describe('Pagination', () => {
    it('builds a window with first, last, neighbours and gaps', () => {
        expect(pageWindow(1, 3)).toEqual([1, 2, 3]);
        expect(pageWindow(5, 10)).toEqual([1, '…', 4, 5, 6, '…', 10]);
        expect(pageWindow(2, 10)).toEqual([1, 2, 3, '…', 10]);
    });
    it('marks the current page, disables Previous on page 1 and reports clicks', () => {
        const onChange = vi.fn();
        render(<Pagination page={1} pageCount={5} onChange={onChange} labels={labels} />);
        expect(screen.getByRole('navigation', { name: 'Pagination' })).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Page 1' })).toHaveAttribute('aria-current', 'page');
        expect(screen.getByRole('button', { name: 'Previous' })).toBeDisabled();
        fireEvent.click(screen.getByRole('button', { name: 'Next' }));
        expect(onChange).toHaveBeenCalledWith(2);
    });
    it('renders nothing for a single page', () => {
        const { container } = render(<Pagination page={1} pageCount={1} onChange={() => {}} labels={labels} />);
        expect(container).toBeEmptyDOMElement();
    });
});

describe('Table', () => {
    const cols = [{ key: 'n', header: 'Name', render: (r: { n: string }) => r.n }];
    it('has a caption and column headers with scope', () => {
        render(<Table caption="Resources" columns={cols} rows={[{ n: 'Guide' }]} rowKey={r => r.n} />);
        expect(screen.getByRole('table', { name: 'Resources' })).toBeInTheDocument();
        expect(screen.getByRole('columnheader', { name: 'Name' })).toHaveAttribute('scope', 'col');
        expect(screen.getByText('Guide')).toBeInTheDocument();
    });
    it('shows the empty slot when there are no rows', () => {
        render(<Table caption="Resources" columns={cols} rows={[]} rowKey={r => r.n} empty={<p>No rows</p>} />);
        expect(screen.getByText('No rows')).toBeInTheDocument();
    });
});

describe('Breadcrumb', () => {
    it('links earlier steps and marks the current page', () => {
        render(<MemoryRouter><Breadcrumb label="Breadcrumb" items={[{ label: 'Home', to: '/' }, { label: 'News', to: '/news' }, { label: 'Article' }]} /></MemoryRouter>);
        expect(screen.getByRole('link', { name: 'News' })).toHaveAttribute('href', '/news');
        expect(screen.getByText('Article')).toHaveAttribute('aria-current', 'page');
    });
});
