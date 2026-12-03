import { photoUrl } from "@/lib/types";
import { Icon } from "./Icon";

export function Thumb({ path, className = "" }: { path?: string; className?: string }) {
  if (!path)
    return (
      <div className={`flex items-center justify-center rounded-xl bg-tint text-muted ${className}`}>
        <Icon name="image" />
      </div>
    );
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={photoUrl(path)} alt="" loading="lazy" className={`w-full rounded-xl object-cover ${className}`} />;
}
