import LoadingState from '../components/LoadingState';

export default function RouteLoading() {
  return <main className="grid min-h-screen place-items-center p-4"><LoadingState message="Loading page…" /></main>;
}
