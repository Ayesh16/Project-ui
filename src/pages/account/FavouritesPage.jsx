import { useSearchParams } from 'react-router';
import { PropertyGrid } from '../../components/PropertyCard.jsx';
import Pagination from '../../components/Pagination.jsx';
import { EmptyState, ErrorState, Loading } from '../../components/States.jsx';
import { useFavourites } from '../../hooks/useFavourites.js';
import { useDocumentTitle } from '../../hooks/useDocumentTitle.js';

export default function FavouritesPage() {
  useDocumentTitle('Favourites');
  const [searchParams, setSearchParams] = useSearchParams();
  const page = Number(searchParams.get('page') ?? 1);
  const { data, isPending, error, refetch } = useFavourites(page);

  if (isPending) return <Loading />;
  if (error) return <ErrorState error={error} onRetry={refetch} />;

  const favourites = data.data.favourites;
  if (favourites.length === 0) {
    return (
      <EmptyState title="No favourites yet" action={{ to: '/properties', label: 'Search properties' }}>
        Tap the heart on any property to save it here.
      </EmptyState>
    );
  }

  return (
    <>
      <h2>Favourites ({data.meta.total})</h2>
      <PropertyGrid properties={favourites.map((f) => f.property)} />
      <Pagination page={page} totalPages={data.meta.totalPages} onChange={(p) => setSearchParams({ page: p })} />
    </>
  );
}
