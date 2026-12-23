import Image from "next/image";
import { foodImage } from "@/lib/foods";
import { cn } from "@/lib/utils";

interface Props {
  id: string;
  /** Để trống khi tên món đã nằm ngay cạnh ảnh. */
  alt?: string;
  sizes?: string;
  className?: string;
  imgClassName?: string;
  priority?: boolean;
}

export function FoodImage({ id, alt = "", sizes = "64px", className, imgClassName, priority }: Props) {
  return (
    <span className={cn("relative block shrink-0 overflow-hidden bg-muted", className)}>
      <Image src={foodImage(id)} alt={alt} fill sizes={sizes} preload={priority} className={cn("object-cover", imgClassName)} />
    </span>
  );
}
