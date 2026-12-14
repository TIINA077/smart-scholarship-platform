import { Loader2 } from 'lucide-react';

const LoadingSpinner = ({ fullScreen = false, message = 'Loading...' }) => {
  if (fullScreen) {
    return (
      <div className="flex min-h-[70vh] flex-col items-center justify-center gap-3 px-4">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-sky-50 text-sky-600 shadow-sm">
          <Loader2 className="h-7 w-7 animate-spin" />
        </div>
        <p className="text-sm font-medium text-slate-600">{message}</p>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center gap-2.5 py-10 text-slate-600">
      <Loader2 className="h-5 w-5 animate-spin text-sky-500" />
      <span className="text-sm font-medium">{message}</span>
    </div>
  );
};

export default LoadingSpinner;
