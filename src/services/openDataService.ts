import { getOrNull } from '../lib/apiConfig';

export interface Dataset { id: string; title: string; columns: string[]; json: string; csv: string }
export interface Catalog { license: string | null; datasets: Dataset[] }

export const openDataService = {
    /** The list of downloadable datasets, or null if it cannot be loaded. */
    catalog: (): Promise<Catalog | null> => getOrNull<Catalog>('/open-data'),
};
