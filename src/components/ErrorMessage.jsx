import useUIStore from "../store/useUIStore";

export default function ErrorMessage() {
  const { error, clearError } = useUIStore();

  if (!error) return null;

  return (
    <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative m-4">
      <strong className="font-bold">Error: </strong>
      <span className="block sm:inline">{error}</span>
      <button onClick={clearError} className="absolute top-0 right-0 mt-2 mr-4 text-red-700 font-bold">
        ✕
      </button>
    </div>
  );
}
