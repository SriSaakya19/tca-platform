
"use client";

import Image from "next/image";
import { useState } from "react";

type PlayerPortraitProps = {
  src: string;
  alt: string;
  initials: string;
};

export default function PlayerPortrait({
  src,
  alt,
  initials,
}: PlayerPortraitProps) {
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <div className="player-image-frame">
      {!imageFailed && (
        <Image
          src={src}
          alt={alt}
          width={480}
          height={600}
          priority
          className="player-portrait"
          onError={() => setImageFailed(true)}
        />
      )}

      <div className="player-monogram">{initials}</div>
    </div>
  );
}
