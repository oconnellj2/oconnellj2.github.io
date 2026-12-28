import {Link, useLocation} from 'react-router';

import {PageTitle} from '@/components/page-title';
import {Button} from '@/components/ui/button';

const NotFound = () => {
	const {pathname} = useLocation();

	return (
		<>
			<PageTitle>Page not found</PageTitle>
			<pre>
				<code className="break-all">
					<span className="text-muted-foreground">{'> '}</span>cd {pathname}
					<br />
					cd: no such file or directory: {pathname}
				</code>
			</pre>
			<Button asChild>
				<Link to="/" className="no-underline">
					Go home
				</Link>
			</Button>
		</>
	);
};

export default NotFound;
