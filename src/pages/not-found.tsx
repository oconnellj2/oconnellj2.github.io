import {Link, useLocation} from 'react-router';

import {Button} from '@/components/ui/button';

const NotFound = () => {
	const {pathname} = useLocation();

	return (
		<>
			<h1>Page not found</h1>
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
