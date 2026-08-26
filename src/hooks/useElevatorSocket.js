import { useEffect, useState } from 'react';
import { io } from 'socket.io-client';

const fallbackElevators = [
  { id: 'A', currentFloor: 5, status: 'STOPPED', direction: 'UP', passengerCount: 4, isOverloaded: false, destinationQueue: [], motorTemp: 38.4, vibration: 0.08, doorCycles: 24, wearLevel: 5.2, isEcoMode: false, totalTrips: 42, kwhConsumed: 1.45 },
  { id: 'B', currentFloor: 8, status: 'STOPPED', direction: 'DOWN', passengerCount: 0, isOverloaded: false, destinationQueue: [], motorTemp: 35.1, vibration: 0.04, doorCycles: 18, wearLevel: 3.8, isEcoMode: true, totalTrips: 31, kwhConsumed: 0.95 },
  { id: 'C', currentFloor: 3, status: 'STOPPED', direction: 'DOWN', passengerCount: 7, isOverloaded: false, destinationQueue: [], motorTemp: 41.2, vibration: 0.14, doorCycles: 39, wearLevel: 7.1, isEcoMode: false, totalTrips: 68, kwhConsumed: 2.30 }
];

export const useElevatorSocket = () => {
  const [socket, setSocket] = useState(null);
  const [elevatorState, setElevatorState] = useState(fallbackElevators);
  const [cameraFrame, setCameraFrame] = useState(null);
  const [isFireActive, setIsFireActive] = useState(false);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    const s = io('http://localhost:4000', { autoConnect: true });

    s.on('connect', () => setIsConnected(true));
    s.on('disconnect', () => setIsConnected(false));

    s.on('elevator_status', (data) => {
      if (Array.isArray(data)) setElevatorState(data);
    });

    s.on('ai_camera_stream', (data) => {
      if (data.frame) setCameraFrame(data);
    });

    s.on('fire_status', (data) => {
      setIsFireActive(data.isFireEmergency);
    });

    setSocket(s);

    return () => s.disconnect();
  }, []);

  // محاكاة محرك الحركة المحلية في حالة Demo Mode (Offline)
  useEffect(() => {
    if (isConnected) return;

    const interval = setInterval(() => {
      setElevatorState(prev => prev.map(el => {
        if (!el.destinationQueue || el.destinationQueue.length === 0) return el;
        const target = el.destinationQueue[0];
        let newFloor = el.currentFloor;
        let newStatus = 'MOVING';
        let newQueue = [...el.destinationQueue];

        if (newFloor < target) newFloor++;
        else if (newFloor > target) newFloor--;

        if (newFloor === target) {
          newQueue.shift();
          newStatus = 'STOPPED';
        }

        return {
          ...el,
          currentFloor: newFloor,
          status: newStatus,
          destinationQueue: newQueue,
          motorTemp: el.motorTemp + 0.5,
          kwhConsumed: el.kwhConsumed + 0.04
        };
      }));
    }, 1000);

    return () => clearInterval(interval);
  }, [isConnected]);

  const callElevator = (elevatorId, floor, direction) => {
    if (socket && isConnected) {
      socket.emit('call_elevator_manual', { floor, direction, elevatorId });
    } else {
      // Offline fallback dispatch
      setElevatorState(prev => prev.map(el => {
        if (el.id === elevatorId && el.currentFloor !== floor) {
          return {
            ...el,
            status: 'MOVING',
            direction: el.currentFloor < floor ? 'UP' : 'DOWN',
            destinationQueue: [floor]
          };
        }
        return el;
      }));
    }
  };

  const toggleFire = () => {
    if (socket && isConnected) {
      socket.emit(isFireActive ? 'reset_fire_emergency' : 'trigger_fire_emergency');
    } else {
      setIsFireActive(!isFireActive);
      if (!isFireActive) {
        setElevatorState(prev => prev.map(el => ({ ...el, currentFloor: 0, status: 'STOPPED', destinationQueue: [] })));
      }
    }
  };

  return { elevatorState, cameraFrame, isFireActive, isConnected, callElevator, toggleFire };
};