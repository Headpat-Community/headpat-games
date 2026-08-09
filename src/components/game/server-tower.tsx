import type { Ref } from "react";
import { cn } from "#/lib/utils";

export type Mood = "idle" | "happy" | "content" | "worried" | "panic" | "dead";

function Face({ mood }: { mood: Mood }) {
	const eyeL = 82;
	const eyeR = 118;
	const eyeY = 72;

	if (mood === "dead") {
		return (
			<g
				className="stroke-muted-foreground"
				strokeWidth={3.5}
				strokeLinecap="round"
			>
				<path
					d={`M${eyeL - 6} ${eyeY - 6}l12 12M${eyeL + 6} ${eyeY - 6}l-12 12`}
				/>
				<path
					d={`M${eyeR - 6} ${eyeY - 6}l12 12M${eyeR + 6} ${eyeY - 6}l-12 12`}
				/>
				<path d="M88 94h24" />
			</g>
		);
	}

	if (mood === "happy") {
		return (
			<g
				className="stroke-primary"
				strokeWidth={4}
				strokeLinecap="round"
				fill="none"
			>
				<path d={`M${eyeL - 7} ${eyeY + 2}q7 -10 14 0`} />
				<path d={`M${eyeR - 7} ${eyeY + 2}q7 -10 14 0`} />
				<path d="M89 90q11 10 22 0" />
			</g>
		);
	}

	const eyeR2 = mood === "panic" ? 6.5 : 5;
	const mouth =
		mood === "content" || mood === "idle"
			? "M91 91q9 7 18 0"
			: mood === "worried"
				? "M91 93q9 -6 18 0"
				: "M92 90h16";

	return (
		<g>
			<circle className="fill-primary" cx={eyeL} cy={eyeY} r={eyeR2} />
			<circle className="fill-primary" cx={eyeR} cy={eyeY} r={eyeR2} />
			{mood === "panic" && (
				<g
					className="stroke-muted-foreground"
					strokeWidth={3}
					strokeLinecap="round"
				>
					<path d={`M${eyeL - 9} ${eyeY - 13}l14 5`} />
					<path d={`M${eyeR + 9} ${eyeY - 13}l-14 5`} />
				</g>
			)}
			<path
				className="stroke-primary"
				d={mouth}
				strokeWidth={3.5}
				strokeLinecap="round"
				fill="none"
			/>
		</g>
	);
}

export function ServerTower({
	mood,
	bodyRef,
	className,
}: {
	mood: Mood;
	bodyRef?: Ref<SVGGElement>;
	className?: string;
}) {
	return (
		<svg
			viewBox="0 0 200 260"
			aria-hidden="true"
			className={cn("h-full w-full", className)}
		>
			<ellipse
				className="fill-foreground/10"
				cx={100}
				cy={247}
				rx={58}
				ry={7}
			/>
			<g ref={bodyRef} className="tower-body">
				<rect
					className="fill-card stroke-border"
					x={44}
					y={26}
					width={112}
					height={212}
					rx={16}
					strokeWidth={2}
				/>
				<rect
					className="fill-muted stroke-border"
					x={58}
					y={42}
					width={84}
					height={68}
					rx={12}
					strokeWidth={2}
				/>
				<Face mood={mood} />

				{[0, 1, 2, 3].map((i) => (
					<rect
						key={i}
						className="fill-muted"
						x={62}
						y={128 + i * 17}
						width={76}
						height={7}
						rx={3.5}
					/>
				))}

				<g
					className={
						mood === "dead" ? "fill-muted-foreground/40" : "fill-primary"
					}
				>
					<circle
						className={mood === "dead" ? undefined : "tower-led"}
						cx={86}
						cy={216}
						r={4}
					/>
					<circle
						className={mood === "dead" ? undefined : "tower-led tower-led-b"}
						cx={100}
						cy={216}
						r={4}
					/>
					<circle
						className={mood === "dead" ? undefined : "tower-led tower-led-c"}
						cx={114}
						cy={216}
						r={4}
					/>
				</g>
			</g>
		</svg>
	);
}
