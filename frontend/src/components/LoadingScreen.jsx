export default function LoadingScreen({ label = 'Loading Human Firewall...' }) {
  return (
    <div className="flex min-h-screen items-center justify-center px-6">
      <div className="panel w-full max-w-md p-10 text-center">
        <div className="mx-auto mb-5 h-14 w-14 animate-pulse rounded-full bg-cyan-400/20 ring-8 ring-cyan-400/10" />
        <p className="font-display text-3xl text-white">Human Firewall</p>
        <p className="mt-3 text-sm text-slate-300">{label}</p>
      </div>
    </div>
  )
}
