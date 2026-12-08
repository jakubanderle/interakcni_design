document.addEventListener('DOMContentLoaded', function () {
	/**
	 * Převede čas ve formátu 0600 na počet minut od půlnoci.
	 */
	function timeToMinutes(time) {
		if (time === null || time === undefined || time === '') {
			return null;
		}

		const normalizedTime = String(time).padStart(4, '0');
		const hours = parseInt(normalizedTime.substring(0, 2), 10);
		const minutes = parseInt(normalizedTime.substring(2, 4), 10);

		if (
			Number.isNaN(hours) ||
			Number.isNaN(minutes) ||
			hours < 0 ||
			hours > 23 ||
			minutes < 0 ||
			minutes > 59
		) {
			return null;
		}

		return (hours * 60) + minutes;
	}

	/**
	 * Převede čas ve formátu 0600 na 6:00.
	 */
	function formatTime(time) {
		const normalizedTime = String(time).padStart(4, '0');
		const hours = parseInt(normalizedTime.substring(0, 2), 10);
		const minutes = normalizedTime.substring(2, 4);

		return `${hours}:${minutes}`;
	}

	/**
	 * Vrátí datum ve formátu YYYY-MM-DD podle lokálního času.
	 */
	function formatDateKey(date) {
		const year = date.getFullYear();
		const month = String(date.getMonth() + 1).padStart(2, '0');
		const day = String(date.getDate()).padStart(2, '0');

		return `${year}-${month}-${day}`;
	}

	/**
	 * Vytvoří nové datum posunuté o zadaný počet dnů.
	 */
	function addDays(date, days) {
		const result = new Date(date);
		result.setHours(12, 0, 0, 0);
		result.setDate(result.getDate() + days);

		return result;
	}

	/**
	 * Najde speciální otevírací dobu platnou pro zadané datum.
	 *
	 * Podporuje i výjimky s rozsahem více dnů:
	 * start: 2026-07-11
	 * end:   2026-07-20
	 */
	function getSpecialOpenHours(date) {
		const dateKey = formatDateKey(date);

		return specialOpenHours.find(item => {
			if (!item.start) {
				return false;
			}

			const start = item.start;
			const end = item.end || item.start;

			return dateKey >= start && dateKey <= end;
		}) || null;
	}

	/**
	 * Vrátí otevírací intervaly pro konkrétní datum.
	 *
	 * Speciální otevírací doba má přednost před standardní.
	 */
	function getIntervalsForDate(date) {
		const specialHours = getSpecialOpenHours(date);

		if (specialHours) {
			if (specialHours.isClosed) {
				return [];
			}

			if (specialHours.openTime &&
			specialHours.closeTime) {
				return [
					{
						open: specialHours.openTime,
						close: specialHours.closeTime,
						special: true,
						label: specialHours.label || ''
					}
				];
			}

			return [];
		}

		const dayOfWeek = date.getDay();
		const intervals = openHours[dayOfWeek];

		return Array.isArray(intervals) ? intervals : [];
	}

	/**
	 * Vyhledá nejbližší budoucí otevření.
	 *
	 * Kontroluje standardní i speciální otevírací dobu.
	 */
	function getNextOpening(date, maxDays = 365) {
		for (let offset = 1; offset <= maxDays; offset++) {
			const nextDate = addDays(date, offset);
			const intervals = getIntervalsForDate(nextDate);

			const firstInterval = intervals.find(interval => {
				return (
					interval.open &&
					interval.close &&
					timeToMinutes(interval.open) !== null &&
					timeToMinutes(interval.close) !== null
				);
			});

			if (firstInterval) {
				return {
					offset,
					date: nextDate,
					time: firstInterval.open
				};
			}
		}

		return null;
	}

	/**
	 * Vygeneruje text budoucího otevření.
	 */
	function getNextOpeningText(nextOpening) {
		if (!nextOpening) {
			return translations.closed;
		}

		if (nextOpening.offset === 1) {
			return `${translations.tomorrowOpen} ${formatTime(nextOpening.time)}`;
		}

		const formattedDate = nextOpening.date.toLocaleDateString('cs-CZ', {
			timeZone: 'Europe/Prague',
			day: 'numeric',
			month: 'numeric'
		});

		return `${translations.open} ${formattedDate} ${translations.at} ${formatTime(nextOpening.time)}`;
	}

	function updateOpeningStatus() {
		const elements = document.querySelectorAll('.todayopen');

		if (!elements.length) {
			return;
		}

		const now = new Date(
			new Date().toLocaleString('en-US', {
				timeZone: 'Europe/Prague'
			})
		);
		const currentMinutes = (now.getHours() * 60) + now.getMinutes();
		const todayIntervals = getIntervalsForDate(now);

		let statusText = '';
		let isClosed = true;

		for (const interval of todayIntervals) {
			const openMinutes = timeToMinutes(interval.open);
			const closeMinutes = timeToMinutes(interval.close);

			if (openMinutes === null || closeMinutes === null) {
				continue;
			}

			/*
			 * Pobočka dnes ještě neotevřela.
			 */
			if (currentMinutes < openMinutes) {
				statusText = `${translations.todayOpenFrom} ${formatTime(interval.open)}`;
				isClosed = true;
				break;
			}

			/*
			 * Pobočka je právě otevřená.
			 */
			if (
				currentMinutes >= openMinutes &&
				currentMinutes < closeMinutes
			) {
				statusText = `${translations.todayOpenUntil} ${formatTime(interval.close)}`;
				isClosed = false;
				break;
			}
		}

		/*
		 * Dnešní provoz skončil nebo je pobočka celý den zavřená.
		 */
		if (!statusText) {
			const nextOpening = getNextOpening(now);

			statusText = getNextOpeningText(nextOpening);
			isClosed = true;
		}

		elements.forEach(element => {
			element.textContent = statusText;
			element.classList.toggle('closed', isClosed);
		});
	}

	// Aktualizace ihned po načtení stránky.
	updateOpeningStatus();

	// Aktualizace každou minutu.
	setInterval(updateOpeningStatus, 60 * 1000);
});