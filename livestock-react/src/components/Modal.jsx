export default function Modal({ id, title, size, onClose, children }) {
  return (
    <div className={`modal-overlay active`} onClick={e => e.target === e.currentTarget && onClose()}>
      <div className={`modal${size === 'sm' ? ' modal-sm' : ''}`}>
        <div className="modal-header">
          <h3>{title}</h3>
          <button className="modal-close" onClick={onClose}><i className="ti ti-x" /></button>
        </div>
        {children}
      </div>
    </div>
  );
}
