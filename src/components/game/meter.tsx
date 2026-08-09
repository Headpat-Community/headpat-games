import { cn } from "#/lib/utils";

export function Meter({
	label,
	value,
	max,
	readout,
	tone = "primary",
	size = "md",
}: {
	label: string;
	value: number;
	max: number;
	readout?: string;
	tone?: "primary" | "danger" | "muted";
	size?: "md" | "sm";
}) {
	const pct = Math.max(0, Math.min(100, (value / max) * 100));

	return (
		<div className="flex items-center gap-3">
			<span className="w-14 shrink-0 font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
				{label}
			</span>
			<div
				role="progressbar"
				aria-label={label}
				aria-valuemin={0}
				aria-valuemax={Math.round(max)}
				aria-valuenow={Math.round(value)}
				aria-valuetext={readout}
				className={cn(
					"flex-1 overflow-hidden rounded-full bg-muted",
					size === "md" ? "h-3" : "h-1.5",
				)}
			>
				{/* No width transition: the game loop rewrites this every frame, and a
				    transition would just chase a target that already moved. */}
				<div
					className={cn(
						"h-full rounded-full",
						tone === "danger" && "bg-destructive",
						tone === "primary" && "bg-primary",
						tone === "muted" && "bg-muted-foreground",
					)}
					style={{ width: `${pct}%` }}
				/>
			</div>
			{readout && (
				<span
					className={cn(
						"w-16 shrink-0 text-right font-mono text-xs tabular-nums",
						tone === "danger" ? "text-destructive" : "text-foreground",
					)}
				>
					{readout}
				</span>
			)}
		</div>
	);
}
