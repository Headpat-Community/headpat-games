import { cn } from "#/lib/utils";

export function Backdrop({
	intensity = "ambient",
	className,
}: {
	intensity?: "hero" | "ambient";
	className?: string;
}) {
	return (
		<div
			className={cn(
				"backdrop",
				intensity === "ambient" && "backdrop--ambient",
				className,
			)}
			aria-hidden="true"
		>
			<div className="backdrop__dots" />
			{intensity === "hero" && <div className="backdrop__glow" />}
		</div>
	);
}
