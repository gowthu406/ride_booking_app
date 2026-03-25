function DriverCard({ driver }) {
  return (
    <div className="panel">
      <h3 className="panel-title">Assigned Driver</h3>
      <div className="row space-between">
        <p>{driver?.name || 'Demo Driver'}</p>
        <p className="muted">{driver?.phone || '+91-90000-00000'}</p>
      </div>
      <p className="muted">Vehicle: {driver?.vehicle || 'Sedan - MH 12 AB 1234'}</p>
    </div>
  );
}

export default DriverCard;
