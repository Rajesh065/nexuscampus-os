interface DataTablePaginationProps {
  page: number;
  pageSize: number;
  totalItems: number;
  onPageChange: (nextPage: number) => void;
  itemLabel?: string;
}

export function DataTablePagination({
  page,
  pageSize,
  totalItems,
  onPageChange,
  itemLabel = 'records',
}: DataTablePaginationProps) {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const start = totalItems === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const end = Math.min(totalItems, safePage * pageSize);

  return (
    <nav className="pagination-bar" aria-label="Pagination">
      <p className="text-sm muted" style={{ margin: 0 }}>
        Showing <strong>{start}</strong>–<strong>{end}</strong> of <strong>{totalItems.toLocaleString()}</strong> {itemLabel}
      </p>
      <div className="row-wrap">
        <button
          type="button"
          className="btn btn-sm"
          disabled={safePage <= 1}
          onClick={() => onPageChange(1)}
        >
          First
        </button>
        <button
          type="button"
          className="btn btn-sm"
          disabled={safePage <= 1}
          onClick={() => onPageChange(safePage - 1)}
        >
          Previous
        </button>
        <span className="badge badge-brand">
          Page {safePage} / {totalPages}
        </span>
        <button
          type="button"
          className="btn btn-sm"
          disabled={safePage >= totalPages}
          onClick={() => onPageChange(safePage + 1)}
        >
          Next
        </button>
        <button
          type="button"
          className="btn btn-sm"
          disabled={safePage >= totalPages}
          onClick={() => onPageChange(totalPages)}
        >
          Last
        </button>
      </div>
    </nav>
  );
}
