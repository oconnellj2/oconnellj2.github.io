import {Component, type ReactNode} from 'react';
import {RefreshCw} from 'lucide-react';

import {Button} from '@/components/ui/button';

/** Keeps the header and footer when a page fails, such as when its file cannot be downloaded. */
export class PageErrorBoundary extends Component<{children: ReactNode}, {hasFailed: boolean}> {
	override state = {hasFailed: false};

	static getDerivedStateFromError = () => ({hasFailed: true});

	override render() {
		if (!this.state.hasFailed) return this.props.children;
		return (
			<div role="alert" className="space-y-4">
				<h1>This page did not load</h1>
				<p>The connection may have dropped, or the site was just updated. Loading it again usually helps.</p>
				<Button onClick={() => location.reload()}>
					<RefreshCw />
					Reload
				</Button>
			</div>
		);
	}
}
