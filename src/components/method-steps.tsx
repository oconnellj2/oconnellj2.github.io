import type {ReactNode} from 'react';
import type {LucideIcon} from 'lucide-react';

type MethodStep = {icon: LucideIcon; title: string; body: ReactNode; formula?: ReactNode; numbers: string[]};

/** The steps of a calculation, each with its formula and numbers next to it. */
export const MethodSteps = ({steps}: {steps: MethodStep[]}) => (
	<ol className="divide-y overflow-hidden rounded-xl border bg-card">
		{steps.map(({icon: Icon, title, body, formula, numbers}, index) => (
			<li key={title} className="grid sm:grid-cols-[3fr_2fr]">
				<div className="flex gap-4 p-6">
					<Icon className="mt-0.5 size-6 shrink-0" strokeWidth={1.5} aria-hidden="true" />
					<div className="space-y-2">
						<h3 className="text-lg font-semibold">
							<span aria-hidden="true" className="mr-2 font-mono text-xs font-normal text-muted-foreground">
								0{index + 1}
							</span>
							{title}
						</h3>
						<p className="text-pretty text-muted-foreground">{body}</p>
					</div>
				</div>
				<div className="flex flex-col justify-center gap-4 border-t bg-muted/40 p-6 sm:border-t-0 sm:border-l">
					{formula && <div className="text-2xl [&>math]:mx-0 [&>math]:w-fit">{formula}</div>}
					<ul className="list-none space-y-1 pl-0 font-mono text-xs leading-5 text-muted-foreground">
						{numbers.map(number => (
							<li key={number}>{number}</li>
						))}
					</ul>
				</div>
			</li>
		))}
	</ol>
);
