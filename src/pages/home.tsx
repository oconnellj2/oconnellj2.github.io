import {Check, X} from 'lucide-react';
import {Link} from 'react-router';

import {ExternalLink} from '@/components/external-link';
import {Card, CardContent, CardDescription, CardHeader, CardTitle} from '@/components/ui/card';
import {projects} from '@/projects';

const examples = [
	{
		topic: 'Code review',
		slop: 'I ran your PR through AI. Here is what it said.',
		attachment: '43 bullet points, mostly about naming',
		better:
			'One blocker: the retry loop never backs off, so a short outage turns into thousands of calls. The rest looks good.'
	},
	{
		topic: 'Incident update',
		slop: 'Please find a comprehensive summary of the incident below.',
		attachment: 'six sections, three of them guesses',
		better:
			'Checkout was down for 14 minutes because a certificate expired. It is renewed, and I am adding an alert today.'
	},
	{
		topic: 'Yes or no question',
		slop: 'Great question! There are several factors to consider.',
		attachment: 'four paragraphs of trade-offs',
		better: 'Yes, ship it Thursday. The migration is the only risk, so run it before noon.'
	}
];

const principles = [
	{
		title: 'Read it first',
		body: 'If it was not worth your time to read, it is not worth theirs. Passing it along unread just hands them your work.'
	},
	{
		title: 'Cut it down',
		body: 'Length is not effort. Lead with the answer, keep what changes a decision, and delete the rest.'
	},
	{
		title: 'Stand behind it',
		body: 'Nobody cares which tool wrote the mistake. You sent it, so you said it.'
	},
	{
		title: 'Explain it without the tool',
		body: 'If you cannot say it in your own words, you do not understand it well enough to send it yet.'
	}
];

const Home = () => (
	<>
		<h1 className="text-4xl text-balance sm:text-6xl">Read It Before You Send It</h1>
		<p className="max-w-2xl text-lg text-muted-foreground">
			AI can write a page in seconds. Your reader still needs minutes to get through it. Use any tool you like, then do
			the reading and the cutting yourself, and send what is left.
		</p>

		<h2>Say this, not that</h2>
		{examples.map(({topic, slop, attachment, better}) => (
			<section key={topic} aria-label={topic} className="space-y-2">
				<h3 className="font-semibold">{topic}</h3>
				<div className="grid gap-4 sm:grid-cols-2">
					<Card className="gap-2 border-dashed bg-transparent text-muted-foreground shadow-none">
						<CardHeader>
							<CardTitle className="flex items-center gap-2">
								<X className="size-4" aria-hidden="true" />
								Don't
							</CardTitle>
						</CardHeader>
						<CardContent>
							<p>{slop}</p>
							<p className="italic">[{attachment}]</p>
						</CardContent>
					</Card>
					<Card className="gap-2 border-foreground">
						<CardHeader>
							<CardTitle className="flex items-center gap-2">
								<Check className="size-4" aria-hidden="true" />
								Do
							</CardTitle>
						</CardHeader>
						<CardContent>
							<p>{better}</p>
						</CardContent>
					</Card>
				</div>
			</section>
		))}

		<h2>Four habits</h2>
		<ol className="grid gap-x-8 gap-y-6 sm:grid-cols-2">
			{principles.map(({title, body}, index) => (
				<li key={title} className="flex gap-4">
					<span aria-hidden="true" className="font-mono text-muted-foreground">
						0{index + 1}
					</span>
					<div>
						<h3 className="font-semibold">{title}</h3>
						<p className="text-muted-foreground">{body}</p>
					</div>
				</li>
			))}
		</ol>
		<p className="text-sm text-muted-foreground">
			Inspired by <ExternalLink href="https://no-slop.ai/">no-slop.ai</ExternalLink>.
		</p>

		<h2>Projects</h2>
		<nav aria-label="Project pages" className="grid gap-4 sm:grid-cols-3">
			{projects.map(({path, title, description, icon: Icon}) => (
				<Link key={path} to={path} className="group rounded-xl no-underline">
					<Card className="h-full gap-4 transition group-hover:-translate-y-1 group-hover:border-foreground group-hover:shadow-md">
						<CardHeader>
							<Icon className="size-5" aria-hidden="true" />
							<CardTitle>{title}</CardTitle>
							<CardDescription>{description}</CardDescription>
						</CardHeader>
					</Card>
				</Link>
			))}
		</nav>
	</>
);

export default Home;
