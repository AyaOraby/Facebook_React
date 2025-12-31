import React from 'react';

const Alert = ({ message, type, onClose }) => {
  if (!message) return null;

  // Map Bootstrap alert types to icons
  const icons = {
    success: 'bi-check-circle-fill',
    danger: 'bi-exclamation-triangle-fill',
    warning: 'bi-exclamation-circle-fill',
    info: 'bi-info-circle-fill'
  };

  return (
    <div
      className="position-fixed top-0 end-0 p-4"
      style={{ zIndex: 1080 }}
    >
      <div
        className={`alert alert-${type} d-flex align-items-center gap-3 shadow-lg border-0 rounded-4 fade show`}
        role="alert"
        style={{ minWidth: '320px' }}
      >
        {/* Icon */}
        <i
          className={`bi ${icons[type] || 'bi-info-circle-fill'} fs-4`}
        ></i>

        {/* Message */}
        <div className="flex-grow-1 fw-semibold">
          {message}
        </div>

        {/* Close button */}
        <button
          type="button"
          className="btn-close"
          onClick={onClose}
        ></button>
      </div>
    </div>
  );
};

export default Alert;
