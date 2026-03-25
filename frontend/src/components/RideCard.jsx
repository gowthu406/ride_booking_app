import { STATUS_LABELS } from '../utils/constants';

function RideCard({ ride }) {
  if (!ride) {
    return <div className="panel">No active ride found.</div>;
  }

  const status = ride.status || 'requested';

  return (
    <div className="panel">
      <div className="row space-between">
        <h3 className="panel-title">Ride #{ride?._id || ride?.id || 'N/A'}</h3>
        <span className={`status-chip status-${status}`}>{STATUS_LABELS[status] || status}</span>
      </div>
      <div className="ride-grid">
        <div>
          <p className="muted">Pickup</p>
          <p>{ride.pickup || 'N/A'}</p>
        </div>
        <div>
          <p className="muted">Drop</p>
          <p>{ride.drop || 'N/A'}</p>
        </div>
        <div>
          <p className="muted">Distance</p>
          <p>{ride.distance ?? 0} km</p>
        </div>
        <div>
          <p className="muted">Fare</p>
          <p>INR {ride.fare ?? 0}</p>
        </div>
      </div>
    </div>
  );
}

export default RideCard;
