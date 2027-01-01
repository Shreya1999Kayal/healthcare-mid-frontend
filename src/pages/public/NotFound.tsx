import { DotLottieReact } from "@lottiefiles/dotlottie-react";
import { Link } from "react-router-dom";

const NotFound = () => {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 text-center">
      <div className="w-full max-w-lg">
        <DotLottieReact src="/404.lottie" loop autoplay />
      </div>
      <h1 className="text-2xl font-semibold">Page not found</h1>
      <Link to="/" className="rounded-lg bg-sky-500 px-5 py-2 text-white">
        Go Home
      </Link>
    </div>
  );
};

export default NotFound;