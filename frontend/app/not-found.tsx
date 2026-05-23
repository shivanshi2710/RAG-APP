import Link from "next/link";

export default function Error() {
  return (
    <div className="flex flex-col items-center justify-center h-full">
      <h1 className="text-6xl font-bold text-gray-800">404</h1>
      <p className="text-xl text-gray-600">Oops! Page not found.</p>
      <Link
        href="/"
        className="mt-4 px-4 py-2 text-white bg-gray-950 rounded hover:bg-gray-800"
      >
        Go back to Home
      </Link>
    </div>
  );
}