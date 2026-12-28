/** The heading takes the focus, so that a keyboard or a screen reader goes on from there. */
export const goToHeading = (id: string, behavior: ScrollBehavior) => {
	const heading = document.getElementById(id);
	heading?.focus({preventScroll: true});
	heading?.scrollIntoView({behavior});
};
