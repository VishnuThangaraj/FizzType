import { Link } from "react-router-dom";

const NotFoundPage = () => {
  return (
    <main className="flex-1 flex flex-col items-center justify-center text-center py-16 px-4 font-mono">
      <div
        className="text-7xl sm:text-8xl font-bold mb-3 select-none"
        style={{ color: "var(--main-color, #e2b714)" }}
      >
        404
      </div>
      <h1
        className="text-xl sm:text-2xl font-medium mb-2"
        style={{ color: "var(--text-color, #d1d0c5)" }}
      >
        Page not found
      </h1>
      <p
        className="text-sm max-w-md mb-8"
        style={{ color: "var(--sub-color, #646669)" }}
      >
        Oops! The page you are looking for does not exist or may have moved.
      </p>
      <Link
        to="/"
        className="px-5 py-2.5 rounded-lg text-sm font-medium transition-opacity hover:opacity-90"
        style={{
          backgroundColor: "var(--main-color, #e2b714)",
          color: "var(--bg-color, #323437)",
        }}
      >
        Back to test
      </Link>
    </main>
  );
};

export default NotFoundPage;
