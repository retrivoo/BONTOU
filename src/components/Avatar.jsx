import { Image } from "@/components/ui/image";
import { colorOf } from "@/lib/goalColors";

export default function Avatar({ name, color, url, className = "w-10 h-10", textClass = "text-sm" }) {
  const c = colorOf(color);
  if (url) {
    return <Image src={url} fittingType="fill" className={`rounded-full object-cover ${className}`} />;
  }
  return (
    <div className={`rounded-full ${c.soft} flex items-center justify-center font-semibold ${c.text} ${textClass} ${className}`}>
      {name ? name.charAt(0).toUpperCase() : "?"}
    </div>
  );
}