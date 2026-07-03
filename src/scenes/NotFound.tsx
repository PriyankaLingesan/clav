import { Link } from "react-router-dom";
import { PixelButton } from "@/components/PixelButton";

export default function NotFound() {
  return (
    <div className="max-w-xl mx-auto px-4 pt-20 text-center">
      <div className="text-6xl animate-bob" aria-hidden>
        🍄
      </div>
      <h1 className="font-pixel text-xl mt-5 text-meadow-deep">lost in the woods</h1>
      <p className="text-xl text-ink/80 mt-3">
        This path doesn't lead anywhere — but the meadow's just back this way.
      </p>
      <Link to="/" className="inline-block mt-6">
        <PixelButton size="lg">take me home</PixelButton>
      </Link>
    </div>
  );
}
