import { useState, useEffect, useRef } from 'react';
import { Howl, Howler } from 'howler';
import { useElevatorSocket } from './hooks/useElevatorSocket';
import { ThreeCanvas } from './components/ThreeCanvas';
import { AICameraStream } from './components/AICameraStream';

// تهيئة المؤثرات الصوتية
const soundEffects = {
  chime: new Howl({ src: ['https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3'], volume: 0.8 }),
  motor: new Howl({ src: ['https://assets.mixkit.co/active_storage/sfx/2578/2578-preview.mp3'], loop: true, volume: 0.35 }),
  alarm: new Howl({ src: ['https://assets.mixkit.co/active_storage/sfx/995/995-preview.mp3'], loop: true, volume: 0.65 })
};

export default function App() {
  const { elevatorState, cameraFrame, isFireActive, isConnected, callElevator, toggleFire } = useElevatorSocket();
  const [selectedElevator, setSelectedElevator] = useState(0);
  const [selectedFloor, setSelectedFloor] = useState(5);
  const [selectedDirection, setSelectedDirection] = useState('UP');
  const [clock, setClock] = useState('--:--:--');
  
  // الاحتفاظ بالحالة السابقة لمعرفة لحظة وصول المصعد
  const prevStatusRef = useRef([false, false, false]);

  // 1. تفعيل محرك الصوت بعد أول ضغطة للمستخدم (لتجاوز حظر المتصفح الصوت التلقائي)
  useEffect(() => {
    const unlockAudio = () => {
      if (Howler.ctx && Howler.ctx.state === 'suspended') {
        Howler.ctx.resume();
      }
    };
    window.addEventListener('click', unlockAudio, { once: true });
    return () => window.removeEventListener('click', unlockAudio);
  }, []);

  // 2. تحديث الساعة
  useEffect(() => {
    const timer = setInterval(() => {
      setClock(new Date().toLocaleTimeString([], { hour12: false }));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // 3. إدارة تشغيل الأصوات (صوت الموتور، جرس الوصول، والإنذار)
  useEffect(() => {
    if (!elevatorState || !elevatorState.length) return;

    let isAnyMoving = false;
    let isAnyOverloaded = false;

    elevatorState.forEach((el, index) => {
      const isMoving = el.status === 'MOVING';
      const wasMoving = prevStatusRef.current[index];

      if (isMoving) isAnyMoving = true;
      if (el.isOverloaded) isAnyOverloaded = true;

      // عند توقف المصعد بعد حركة -> شغل جرس الوصول (Chime)
      if (!isMoving && wasMoving) {
        soundEffects.chime.play();
      }

      prevStatusRef.current[index] = isMoving;
    });

    // تشغيل/إيقاف صوت الموتور أثناء الحركة
    if (isAnyMoving) {
      if (!soundEffects.motor.playing()) soundEffects.motor.play();
    } else {
      if (soundEffects.motor.playing()) soundEffects.motor.stop();
    }

    // تشغيل/إيقاف إنذار الحريق أو الحمولة الزائدة
    if (isAnyOverloaded || isFireActive) {
      if (!soundEffects.alarm.playing()) soundEffects.alarm.play();
    } else {
      if (soundEffects.alarm.playing()) soundEffects.alarm.stop();
    }
  }, [elevatorState, isFireActive]);

  const activeElevator = elevatorState[selectedElevator] || {};

  const handleCall = () => {
    const targetEl = elevatorState[selectedElevator];
    if (targetEl) {
      callElevator(targetEl.id, selectedFloor, selectedDirection);
    }
  };

  return (
    <div className="relative w-screen h-screen bg-[#0c0d0e] text-[#f5efe3] overflow-hidden font-sans select-none">
      <ThreeCanvas elevatorState={elevatorState} selectedElevator={selectedElevator} isFireActive={isFireActive} />

      {/* TopBar */}
      <header className="absolute top-5 left-7 right-7 z-10 flex justify-between items-center pointer-events-none">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 border border-[#d7b77b] rounded-full flex items-center justify-center font-bold text-xs text-[#d7b77b] bg-black/40">
            AG
          </div>
          <div>
            <h1 className="font-bold text-sm tracking-[3px] font-mono">AURELIA GRAND HOTEL</h1>
            <p className="text-[9px] text-[#a9a39a] tracking-wider uppercase">Luxury. Intelligence. Vertical Mobility.</p>
          </div>
        </div>
        <div className="flex items-center gap-6 pointer-events-auto">
          <div className="text-right border-l border-white/10 pl-4">
            <span className="text-[9px] text-[#a9a39a] block uppercase">Local time</span>
            <span className="font-semibold text-xs font-mono">{clock}</span>
          </div>
          <div className="text-xs font-semibold px-3 py-1.5 rounded bg-black/40 border border-white/10">
            <span className={isConnected ? 'text-[#79d29a]' : 'text-[#ed7770]'}>
              {isConnected ? '● Connected · Socket.IO' : '● Demo Mode'}
            </span>
          </div>
        </div>
      </header>

      {/* Side Panel */}
      <aside className="absolute right-7 top-24 bottom-14 w-90 bg-neutral-900/85 backdrop-blur-md border border-[#d7b77b]/20 rounded-2xl p-4 overflow-y-auto z-10 shadow-2xl flex flex-col gap-4">
        {/* AI Camera Stream Box */}
        <AICameraStream cameraFrame={cameraFrame} isConnected={isConnected} />

        {/* Fleet Cards */}
        <div className="border-b border-white/10 pb-3">
          <div className="flex justify-between items-center mb-2">
            <h2 className="text-[10px] font-semibold text-[#f0d6a0] uppercase tracking-widest">Elevator Fleet</h2>
            <span className="text-[10px] text-[#a9a39a]">{elevatorState.length} online</span>
          </div>
          <div className="space-y-2">
            {elevatorState.map((el, i) => (
              <div
                key={el.id}
                onClick={() => setSelectedElevator(i)}
                className={`p-3 rounded-lg border cursor-pointer transition-all ${
                  selectedElevator === i ? 'border-[#d7b77b] bg-[#d7b77b]/10' : 'border-white/10 bg-white/5'
                }`}
              >
                <div className="flex justify-between font-bold text-xs">
                  <span>ELEVATOR {el.id}</span>
                  <span className="text-base font-mono">{String(el.currentFloor ?? 0).padStart(2, '0')}</span>
                </div>
                <div className="text-[10px] text-[#a9a39a] mt-1 flex items-center justify-between">
                  <span>{el.isEcoMode ? '🍃 Eco-Standby' : el.status}</span>
                  <span>AI Load: <strong>{el.passengerCount || 0}/12</strong></span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Destination Control Panel */}
        <div className="border-b border-white/10 pb-3">
          <h2 className="text-[10px] font-semibold text-[#f0d6a0] uppercase tracking-widest mb-2">Destination Control</h2>
          <div className="grid grid-cols-6 gap-1.5">
            {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(f => (
              <button
                key={f}
                onClick={() => setSelectedFloor(f)}
                className={`h-8 rounded text-xs font-semibold border transition-all ${
                  selectedFloor === f ? 'bg-[#d7b77b] text-neutral-900 border-[#d7b77b]' : 'border-white/10 bg-white/5 text-[#cbc4b6]'
                }`}
              >
                {f === 0 ? 'G' : f}
              </button>
            ))}
          </div>
          <div className="flex gap-2 mt-2">
            <button
              onClick={() => setSelectedDirection('UP')}
              className={`flex-1 py-1.5 rounded text-xs border ${selectedDirection === 'UP' ? 'border-[#d7b77b] bg-[#d7b77b]/10 text-[#f0d6a0]' : 'border-white/10 text-[#a9a39a]'}`}
            >
              UP ↑
            </button>
            <button
              onClick={() => setSelectedDirection('DOWN')}
              className={`flex-1 py-1.5 rounded text-xs border ${selectedDirection === 'DOWN' ? 'border-[#d7b77b] bg-[#d7b77b]/10 text-[#f0d6a0]' : 'border-white/10 text-[#a9a39a]'}`}
            >
              DOWN ↓
            </button>
          </div>
          <button
            onClick={handleCall}
            className="w-full mt-3 py-2.5 rounded font-bold text-xs bg-gradient-to-r from-[#b89051] to-[#e0c084] text-neutral-900 tracking-wider hover:brightness-110 active:scale-95 transition-all"
          >
            CALL ELEVATOR
          </button>
        </div>

        {/* Predictive Maintenance Panel */}
        <div className="border-b border-white/10 pb-3">
          <h2 className="text-[10px] font-semibold text-[#f0d6a0] uppercase tracking-widest mb-2">Predictive Maintenance</h2>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="bg-white/5 p-2 rounded border border-white/5">
              <span className="text-[9px] text-[#a9a39a] block uppercase">Motor Temp</span>
              <span className="font-semibold text-sm">{Number(activeElevator.motorTemp || 38).toFixed(1)} °C</span>
            </div>
            <div className="bg-white/5 p-2 rounded border border-white/5">
              <span className="text-[9px] text-[#a9a39a] block uppercase">Vibration</span>
              <span className="font-semibold text-sm">{Number(activeElevator.vibration || 0.12).toFixed(2)} m/s²</span>
            </div>
            <div className="bg-white/5 p-2 rounded border border-white/5">
              <span className="text-[9px] text-[#a9a39a] block uppercase">Door Cycles</span>
              <span className="font-semibold text-sm">{activeElevator.doorCycles || 0}</span>
            </div>
            <div className="bg-white/5 p-2 rounded border border-white/5">
              <span className="text-[9px] text-[#a9a39a] block uppercase">Motor Wear</span>
              <span className="font-semibold text-sm">{Number(activeElevator.wearLevel || 5.0).toFixed(1)}%</span>
            </div>
          </div>
        </div>

        {/* Eco-Mode & Energy Analytics */}
        <div className="border-b border-white/10 pb-3">
          <h2 className="text-[10px] font-semibold text-[#f0d6a0] uppercase tracking-widest mb-2">Eco-Mode & Analytics</h2>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="bg-white/5 p-2 rounded border border-white/5">
              <span className="text-[9px] text-[#a9a39a] block uppercase">Total Trips</span>
              <span className="font-semibold text-sm">{activeElevator.totalTrips || 0}</span>
            </div>
            <div className="bg-white/5 p-2 rounded border border-white/5">
              <span className="text-[9px] text-[#a9a39a] block uppercase">Energy Used</span>
              <span className="font-semibold text-sm">{Number(activeElevator.kwhConsumed || 0).toFixed(2)} kWh</span>
            </div>
          </div>
        </div>

        {/* Emergency Button */}
        <button
          onClick={toggleFire}
          className={`w-full py-3 rounded-lg font-bold text-xs tracking-wider transition-all hover:brightness-110 active:scale-95 ${
            isFireActive ? 'bg-gradient-to-r from-emerald-500 to-green-700 text-white' : 'bg-gradient-to-r from-red-500 to-rose-700 text-white'
          }`}
        >
          {isFireActive ? '✅ RESET FIRE EMERGENCY' : '🔥 TRIGGER FIRE EVACUATION'}
        </button>
      </aside>
    </div>
  );
}