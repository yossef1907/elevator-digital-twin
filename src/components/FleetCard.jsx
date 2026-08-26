import React from 'react';

export default function FleetCard({ elevator }) {
  return (
    <div className="fleet-card">
      <h3>Elevator {elevator?.id || 'Unknown'}</h3>
      <p>Status: {elevator?.status || 'Idle'}</p>
    </div>
  );
}
