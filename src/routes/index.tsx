"use client";

import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useId, useRef } from "react";
import { HoverBorderGradient } from "@/components/aceternity/hover-border-gradient";
import { SparklesCore } from "@/components/aceternity/sparkles";
import { TypewriterEffect } from "@/components/aceternity/typewriter-effect";

export const Route = createFileRoute("/")({
	component: Home,
});

function Home() {
	const containerRef = useRef<HTMLDivElement>(null);

	useEffect(() => {
		const handleMouseMove = (e: MouseEvent) => {
			if (!containerRef.current) return;
			const rect = containerRef.current.getBoundingClientRect();
			const x = e.clientX - rect.left;
			const y = e.clientY - rect.top;

			const floatingElements =
				containerRef.current.querySelectorAll(".floating-element");
			floatingElements.forEach((el) => {
				const element = el as HTMLElement;
				const offsetX = (x - rect.width / 2) * 0.03;
				const offsetY = (y - rect.height / 2) * 0.03;
				element.style.transform = `translate(${offsetX}px, ${offsetY}px)`;
			});
		};

		window.addEventListener("mousemove", handleMouseMove);
		return () => window.removeEventListener("mousemove", handleMouseMove);
	}, []);

	return (
		<main
			ref={containerRef}
			className="min-h-screen bg-black text-white overflow-hidden relative"
		>
			{/* Animated background with sparkles */}
			<div className="fixed inset-0 pointer-events-none">
				<SparklesCore
					id={useId()}
					minSize={0.4}
					maxSize={1}
					particleDensity={100}
					className="w-full h-full"
					particleColor="#FFFFFF"
				/>
			</div>

			{/* Floating decorative elements */}
			<div className="fixed inset-0 pointer-events-none overflow-hidden">
				<div className="floating-element absolute top-20 left-10 text-6xl opacity-20">
					🖥️
				</div>
				<div className="floating-element absolute bottom-32 right-20 text-7xl opacity-15">
					⚡
				</div>
				<div className="floating-element absolute top-1/3 right-1/4 text-5xl opacity-20">
					🚀
				</div>
				<div className="floating-element absolute bottom-1/4 left-1/3 text-6xl opacity-15">
					💜
				</div>
			</div>

			{/* Main content */}
			<div className="relative z-10 flex flex-col items-center justify-center min-h-screen px-4 sm:px-6 lg:px-8">
				{/* Header section */}
				<div className="text-center my-12 space-y-8 max-w-4xl">
					<div className="relative">
						<h1 className="text-6xl sm:text-7xl lg:text-8xl font-black bg-clip-text text-transparent bg-linear-to-r from-purple-400 via-pink-400 to-purple-400 mb-4">
							headpat.games
						</h1>
						<p className="text-xl sm:text-2xl text-gray-300 font-light">
							this belongs to headpat.space
						</p>
					</div>

					<TypewriterEffect
						words={[
							{ text: "Wait,", className: "text-white" },
							{ text: "you", className: "text-purple-400" },
							{ text: "came", className: "text-white" },
							{ text: "here", className: "text-pink-400" },
							{ text: "looking", className: "text-white" },
							{ text: "for", className: "text-purple-400" },
							{ text: "games?", className: "text-pink-400" },
						]}
					/>
				</div>

				{/* Features Grid */}
				<div className="w-full max-w-6xl grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-16">
					<HoverBorderGradient
						containerClassName="h-full"
						className="dark:bg-black bg-white dark:text-white text-black flex items-start p-8 rounded-xl space-y-4 flex-col h-full"
						borderRadius="12px"
					>
						<div className="text-5xl">🎮</div>
						<h2 className="text-2xl font-black">It's All Games</h2>
						<p className="text-gray-400 text-sm leading-relaxed">
							Headpat.space runs everything. Even the games. This domain too
							apparently.
						</p>
					</HoverBorderGradient>

					<HoverBorderGradient
						containerClassName="h-full"
						className="dark:bg-black bg-white dark:text-white text-black flex items-start p-8 rounded-xl space-y-4 flex-col h-full"
						borderRadius="12px"
					>
						<div className="text-5xl">🌍</div>
						<h2 className="text-2xl font-black">Wherever You Are</h2>
						<p className="text-gray-400 text-sm leading-relaxed">
							Headpat.space has a presence everywhere. Including here. Plot
							twist.
						</p>
					</HoverBorderGradient>

					<HoverBorderGradient
						containerClassName="h-full"
						className="dark:bg-black bg-white dark:text-white text-black flex items-start p-8 rounded-xl space-y-4 flex-col h-full"
						borderRadius="12px"
					>
						<div className="text-5xl">📍</div>
						<h2 className="text-2xl font-black">You're Here</h2>
						<p className="text-gray-400 text-sm leading-relaxed">
							Congrats! You found a headpat.space domain. Now what are you doing
							here?
						</p>
					</HoverBorderGradient>

					<HoverBorderGradient
						containerClassName="h-full"
						className="dark:bg-black bg-white dark:text-white text-black flex items-start p-8 rounded-xl space-y-4 flex-col h-full"
						borderRadius="12px"
					>
						<div className="text-5xl">🏗️</div>
						<h2 className="text-2xl font-black">Under Construction</h2>
						<p className="text-gray-400 text-sm leading-relaxed">
							Literally everything about us is under construction. That's the
							vibe.
						</p>
					</HoverBorderGradient>

					<HoverBorderGradient
						containerClassName="h-full"
						className="dark:bg-black bg-white dark:text-white text-black flex items-start p-8 rounded-xl space-y-4 flex-col h-full"
						borderRadius="12px"
					>
						<div className="text-5xl">🧠</div>
						<h2 className="text-2xl font-black">No Clue</h2>
						<p className="text-gray-400 text-sm leading-relaxed">
							Honest answer? We're just as confused as you are about what this
							site is for.
						</p>
					</HoverBorderGradient>

					<HoverBorderGradient
						containerClassName="h-full"
						className="dark:bg-black bg-white dark:text-white text-black flex items-start p-8 rounded-xl space-y-4 flex-col h-full"
						borderRadius="12px"
					>
						<div className="text-5xl">💜</div>
						<h2 className="text-2xl font-black">headpat.space</h2>
						<p className="text-gray-400 text-sm leading-relaxed">
							But if you need hosting, go there instead. This is just a fun
							little spot.
						</p>
					</HoverBorderGradient>
				</div>

				{/* Stats Section */}
				<div className="w-full max-w-4xl bg-linear-to-r from-purple-500/10 to-pink-500/10 border border-purple-500/20 rounded-2xl p-8 mb-16 backdrop-blur-sm">
					<div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
						<div className="space-y-2">
							<p className="text-4xl font-black text-purple-400">∞</p>
							<p className="text-sm text-gray-400">Domains</p>
						</div>
						<div className="space-y-2">
							<p className="text-4xl font-black text-pink-400">1</p>
							<p className="text-sm text-gray-400">Company</p>
						</div>
						<div className="space-y-2">
							<p className="text-4xl font-black text-purple-400">???</p>
							<p className="text-sm text-gray-400">Purpose</p>
						</div>
						<div className="space-y-2">
							<p className="text-4xl font-black text-pink-400">Yes</p>
							<p className="text-sm text-gray-400">Chaos</p>
						</div>
					</div>
				</div>

				{/* CTA Section */}
				<div className="w-full max-w-2xl space-y-6 text-center">
					<h2 className="text-4xl font-black">
						Lost?{" "}
						<span className="bg-clip-text text-transparent bg-linear-to-r from-purple-400 to-pink-400">
							headpat.space
						</span>
					</h2>
					<p className="text-gray-400 text-lg">
						This is just a domain. But a domain worth visiting.
					</p>

					<div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
						<a
							href="https://headpat.space"
							target="_blank"
							rel="noopener noreferrer"
						>
							<HoverBorderGradient
								containerClassName="w-full sm:w-auto"
								className="dark:bg-black bg-white text-white dark:text-white font-black px-8 py-4 rounded-xl text-center"
								borderRadius="8px"
							>
								Go to headpat.space
							</HoverBorderGradient>
						</a>

						<button
							type="button"
							className="px-8 py-4 border border-purple-500/50 hover:border-purple-400 text-purple-400 font-black rounded-xl transition-all hover:bg-purple-500/10"
						>
							Stay Here Anyway
						</button>
					</div>
				</div>

				{/* Footer */}
				<div className="my-20 text-center text-gray-500 text-sm space-y-2 max-w-2xl">
					<p>"I didn't know this domain existed" - Everyone, probably</p>
					<p className="text-xs">
						© {new Date().getFullYear()} headpat.space - This belongs to us. All
						of it.
					</p>
				</div>
			</div>
		</main>
	);
}
