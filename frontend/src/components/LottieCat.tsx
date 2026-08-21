import { DotLottieReact } from "@lottiefiles/dotlottie-react";

const CAT_ANIMATION_SRC =
  "https://assets-v2.lottiefiles.com/a/e88e947e-117e-11ee-b32b-1f49352a17f5/h9q2N827xF.lottie";

export function LottieCat({ className }: { className?: string }) {
  return <DotLottieReact src={CAT_ANIMATION_SRC} loop autoplay className={className} />;
}
