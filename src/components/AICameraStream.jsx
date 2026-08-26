export const AICameraStream = ({ cameraFrame, isConnected }) => {
  return (
    <div className="p-4 border-b border-white/10">
      <div className="flex justify-between items-center mb-3">
        <span className="text-xs font-semibold text-amber-200 uppercase tracking-widest">AI Camera Stream</span>
        <span className={`text-[10px] font-bold ${cameraFrame ? 'text-green-400' : 'text-red-400'}`}>
          {cameraFrame ? '● LIVE STREAM' : 'OFFLINE'}
        </span>
      </div>
      <div className="w-full h-40 bg-black rounded-lg overflow-hidden border border-white/10 relative flex items-center justify-center">
        {cameraFrame?.frame ? (
          <img src={cameraFrame.frame} alt="AI Camera Stream" className="w-full h-full object-cover" />
        ) : (
          <span className="text-xs text-neutral-500">Waiting for AI Camera Stream...</span>
        )}
      </div>
    </div>
  );
};