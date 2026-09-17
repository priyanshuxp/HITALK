// components/VideoCall/ConnectionStatus.tsx

interface ConnectionStatusProps {
  label: string;
  lobby: boolean;
  partnerLeft: boolean;
  nudityDetected?: boolean;
}

export const ConnectionStatus = ({
  label,
  lobby,
  partnerLeft,
  nudityDetected = false
}: ConnectionStatusProps) => {
  return (
    <div className="absolute top-4 left-4">
      <div className="bg-black/70 backdrop-blur-sm text-white px-4 py-2 rounded-lg">
        <p className="text-lg font-semibold">{label}</p>
        <div className="flex items-center gap-2 mt-1">
          {lobby && !partnerLeft && (
            <>
              <div className="w-2 h-2 bg-yellow-400 rounded-full animate-pulse"></div>
              <span className="text-xs text-yellow-200">Connecting...</span>
            </>
          )}
          {!lobby && !partnerLeft && (
            <>
              <div className="w-2 h-2 bg-green-400 rounded-full"></div>
              <span className="text-xs text-green-200">Connected</span>
            </>
          )}
          {partnerLeft && !nudityDetected && (
            <>
              <div className="w-2 h-2 bg-red-400 rounded-full"></div>
              <span className="text-xs text-red-200">Disconnected</span>
            </>
          )}
          {partnerLeft && nudityDetected && (
            <>
              <div className="w-2 h-2 bg-red-400 rounded-full"></div>
              <span className="text-xs text-red-200">Left (Inappropriate)</span>
            </>
          )}
        </div>
      </div>
    </div>
  );
};