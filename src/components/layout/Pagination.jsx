import React from 'react';

const Pagination = ({ 
  pagination, 
  loadingMore, 
  onPrevious, 
  onNext, 
  onLoadMore 
}) => {
  return (
    <div className="card shadow mb-4">
      <div className="card-body text-center">
        <div className="d-flex justify-content-center align-items-center gap-3">
          <button
            className="btn btn-outline-primary"
            onClick={onPrevious}
            disabled={!pagination.hasPrevPage || loadingMore}
          >
            <i className="bi bi-chevron-left me-2"></i>
            Previous
          </button>

          <div className="text-muted">
            Page {pagination.currentPage} of {pagination.totalPages}
          </div>

          <button
            className="btn btn-outline-primary"
            onClick={onNext}
            disabled={!pagination.hasNextPage || loadingMore}
          >
            Next
            <i className="bi bi-chevron-right ms-2"></i>
          </button>
        </div>

        {pagination.hasNextPage && (
          <div className="mt-3">
            <button
              className="btn btn-primary"
              onClick={onLoadMore}
              disabled={loadingMore}
            >
              {loadingMore ? (
                <>
                  <span className="spinner-border spinner-border-sm me-2"></span>
                  Loading...
                </>
              ) : (
                <>
                  <i className="bi bi-plus-circle me-2"></i>
                  Load More Posts
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Pagination;