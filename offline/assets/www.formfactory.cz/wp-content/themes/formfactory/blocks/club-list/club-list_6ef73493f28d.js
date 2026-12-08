document.addEventListener('DOMContentLoaded', () => {
	let filtersGrid = document.querySelectorAll('.filter-grid');
	filtersGrid.forEach(grid => {
		const links = grid.querySelectorAll('.filter a');
		const elements = grid.querySelectorAll('.grid-banners [data-filter]');
		const contentElement = grid.querySelector('.grid-banners');

		links.forEach(link => {
			link.addEventListener('click', (event) => {
				event.preventDefault();
				const filter = event.target.getAttribute('href').substring(1); // remove the '#' from href

				// Toggle the 'change-club' class on the contentElement
				contentElement.classList.toggle('change-club');

				// Add 'is-style-outline' class to all links and remove from the current one
				links.forEach(blink => {
					blink.parentNode.classList.remove('selected-but');
				});
				link.parentNode.classList.add('selected-but');

				// Set a timer to update the elements after 300ms
				const timer = setTimeout(() => {
					elements.forEach(element => {
						if (filter === 'all') {
							element.classList.remove('hide-club');
						} else {
							if (element.getAttribute('data-filter') === filter) {
								element.classList.remove('hide-club');
							} else {
								element.classList.add('hide-club');
							}
						}
					});
				}, 300);
			});
		});
	});
});
document.addEventListener('DOMContentLoaded', () => {
	let filtersBox = document.querySelectorAll('.filter-box');
	filtersBox.forEach(box => {
		const links = box.querySelectorAll('.filter a');
		const elements = box.querySelectorAll('.scroll-box [data-filter]');
		const contentElement = box.querySelector('.scroll-box');

		links.forEach(link => {
			link.addEventListener('click', (event) => {
				event.preventDefault();
				const filter = event.target.getAttribute('href').substring(1); // remove the '#' from href

				let firstMatchingElement = null;
				firstMatchingElement = contentElement.querySelector(`[data-filter="${filter}"]`);
				
				if (firstMatchingElement) {
					const scrollX = firstMatchingElement.offsetLeft;
					contentElement.scrollTo({ left: scrollX, behavior: 'smooth' });
				}
			});
		});
		const handleScrollEnd = () => {
			clearTimeout(contentElement.scrollTimeout);
			contentElement.scrollTimeout = setTimeout(() => {
				// Získej levý okraj scroll boxu
				const scrollLeft = contentElement.scrollLeft;

				// Najdi první element, který je vlevo viditelný
				let firstVisibleElement = null;
				elements.forEach(element => {
					if (element.offsetLeft >= scrollLeft) {
						if (!firstVisibleElement || element.offsetLeft < firstVisibleElement.offsetLeft) {
							firstVisibleElement = element;
						}
					}
				});

				// Pokud je nalezen první viditelný element, vrať jeho data-filter hodnotu
				if (firstVisibleElement) {
					city = firstVisibleElement.getAttribute('data-filter');
					console.log('First visible element data-filter:', city);
					if(city){
						links.forEach(blink => {
							blink.parentNode.classList.remove('selected-but');
						});
						console.log(`a[href="#${city}"]`);
						box.querySelector(`.filter a[href="#${city}"]`).parentNode.classList.add('selected-but');
					}
				}
			}, 100); // 100ms timeout after scroll ends
		};
		contentElement.addEventListener('scroll', handleScrollEnd);
		handleScrollEnd();
	});
});
