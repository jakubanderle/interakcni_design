//javascript quick select club via #searchclubs
//

if (typeof membershipJsonLang === 'undefined') {
  var membershipJsonLang = 'cs';
}

if (typeof membershipJsonFileUrl === 'undefined') {
  var membershipJsonFileUrl = 'https://www.formfactory.cz/wp-content/themes/formfactory/inc/json-club.php';
}

//const md = new Date();
//const mdate = md.toISOString().split('T')[0];
//var membershipJsonFile = membershipJsonFileUrl + '?date=' + mdate + '&lang=' + membershipJsonLang;
var membershipJsonFile = membershipJsonFileUrl + '?lang=' + membershipJsonLang;
var membershipJsonData = null;
var membershipJsonLoad = null;

document.addEventListener("DOMContentLoaded", function(){
	first = 1;
	const jsonDataDiv = document.getElementById('membership-modal-list-club');
	var modalSearchInput = document.getElementById("membership-modal-search-input");
	let cityLayout = '<h3>%%city%%</h3>';
	let clubLayout = '<p><a href="%%link%%">%%club%%</a></p>';
	let clubLayoutWithoutTimetable = clubLayout;
	
	// get element City headline
	const elementCityLayout = jsonDataDiv.querySelector('.membership-city-layout');
	if (elementCityLayout) {
		elementCityLayout.dataset.city = "%%city%%";
		cityLayout = elementCityLayout.outerHTML;
		elementCityLayout.remove();
	}else{
		console.log('Element .membership-city-layout not found.');
	}
	// get elements row of clubs
	const elementClubLayout = jsonDataDiv.querySelector('.membership-club-layout');
	if (elementClubLayout) {
		elementClubLayout.dataset.city = "%%city%%";
		elementClubLayout.dataset.name = "%%club%%";
		elementClubLayout.dataset.keys = "%%keys%%";
		clubLayout = elementClubLayout.outerHTML;
/*		const elementTimetable = elementClubLayout.querySelector('.timetable');
		if(elementTimetable){
			console.log('find .timetable');
			elementTimetable.innerHTML = '';
		}
		clubLayoutWithoutTimetable = elementClubLayout.outerHTML;
*/
		elementClubLayout.remove();
	}else{
		console.log('Element .club-layout not found.');
	}
	
	function modalCheckHashChange() {
		if (window.location.hash.indexOf('searchclubs') !== -1 && first) {
			first = 0;
			modalDisplayClubs(1);
		}
	}
	window.onhashchange = modalCheckHashChange;
	modalCheckHashChange();

	// call event
	const modalTriggerEvent = (el, eventType, detail) => el.dispatchEvent(new CustomEvent(eventType, { detail }));

	// add event click to elememnts className=="showclubs" 
	/*var modalActivateModal = document.querySelectorAll(".showclubs a, a.showclubs");
	modalActivateModal.forEach(function(link) {
		link.addEventListener("click", function(event) {
			event.preventDefault();
			window.location.hash = '#searchclubs';
		});
	});*/
	
	// add event to predefined words citis and words
	var modalHelpInputValues = document.querySelectorAll(".membership-modal-help-input-value a");
	modalHelpInputValues.forEach(function(span) {
		span.addEventListener("click", function(event) {
			event.preventDefault();
			var inputValue = span.textContent;
			modalSearchInput.value = inputValue;
			modalSearchInput.focus();
			modalTriggerEvent(document.getElementById("membership-modal-search-input"), "input");
		});
	});
	
	// event reset button
	modalResetForm = document.querySelector("form#membership-modal-find-club");
	if(modalResetForm){
		modalResetForm.addEventListener("reset", function() {
			modalSearchInput.value = "";
			modalTriggerEvent(modalSearchInput, "input");
			modalSearchInput.focus();
		});
	}
	
	//event input search club input
	modalSearchInput.addEventListener("input", function() {
		
		var titles = document.querySelectorAll(".membership-city-layout");
		var items = document.querySelectorAll(".membership-club-layout");
		var searchTerm = this.value.toLowerCase();
		searchTerm = searchTerm.replace(/\b(\w+)\s(\d+)\b/g, "$1*$2");
		var searchTerms = searchTerm.split(" ");
		searchTerms = searchTerms.map(hodnota => hodnota.replace(/\b(\w+)\*(\d+)\b/g, "$1 $2"));
		
		if(searchTerm.length>1){
			items.forEach(function(item) {
				var keys = item.dataset.keys.toLowerCase();
				var hidden = false;
				for (const term of searchTerms) {
					//if(term.length>1){
						if (keys.includes(term) && !hidden) {
							hidden = false;
						}else{
							hidden = true;
						}
					//}
				}
				if (hidden) {
					item.classList.add("hidden");
				} else {
					item.classList.remove("hidden");
				}
			});
		}else if(searchTerm.length>0){
			for (const item of items) {
				if (item.dataset.name.toLowerCase().includes(searchTerm) || item.dataset.city.toLowerCase().includes(searchTerm)) {
					item.classList.remove("hidden");
				}else{
					item.classList.add("hidden");
				}
			}
		}else{
			items.forEach(function(item) {
				item.classList.remove("hidden");
			});
		}
		for (const title of titles) {
			if(document.querySelectorAll('.membership-club-layout[data-city="'+title.dataset.city+'"]:not(.hidden)').length){
				title.classList.remove("hidden");
			}else{
				title.classList.add("hidden");
			}
		}
	});
	
	document.getElementById("membership-modal-find-club").addEventListener("submit", function(event) {
		event.preventDefault();
		//var modalSearchInput = document.getElementById("membership-modal-search-input");
		var modalSearchResults = document.getElementById("membership-modal-list-club");

		if (modalSearchInput.value === "") {
			// If search input is empty, focus on it
			modalSearchInput.focus();
		} else {
			modalTriggerEvent(document.getElementById("membership-modal-search-input"), "input");
			modalSearchResults.scrollIntoView({ behavior: 'smooth' });
		}
	});


	// Funkce pro výpočet vzdálenosti mezi dvěma body pomocí haversinovy formule
	function calculateDistance(lat1, lon1, lat2, lon2) {
		const R = 6371; // poloměr Země v km
		const dLat = deg2rad(lat2 - lat1);
		const dLon = deg2rad(lon2 - lon1);
		const a =
			Math.sin(dLat / 2) * Math.sin(dLat / 2) +
			Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) *
			Math.sin(dLon / 2) * Math.sin(dLon / 2);
		const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
		const d = R * c; // vzdálenost v km
		return d;
	}

	// Funkce pro převod stupňů na radiány
	function deg2rad(deg) {
		return deg * (Math.PI / 180);
	}
	
	function modalLoadJson(lang) {
		if(membershipJsonLoad == null){
			const cachedData = localStorage.getItem('cachedJSONData'+membershipJsonLang);
            const lastFetchTime = localStorage.getItem('lastFetchTime'+membershipJsonLang);
            const now = new Date().getTime();
            const oneDayInMilliseconds = 3600000;
			if (cachedData && lastFetchTime && (now - lastFetchTime) < oneDayInMilliseconds) {
				membershipJsonData = JSON.parse(cachedData);
				//console.log(membershipJsonData);
			} else {
				fetch(membershipJsonFile)
					.then(response => response.json())
					.then(data => {
						// Vytvoření HTML obsahu z JSON dat
						membershipJsonData = data;
						localStorage.setItem('cachedJSONData'+membershipJsonLang, JSON.stringify(data));
                        localStorage.setItem('lastFetchTime'+membershipJsonLang, now);
				})
				.catch(error => console.error('Error fetching JSON:', error));
			}
		}
	}

	async function modalGetCurrentLocation() {
		return new Promise((resolve, reject) => {
			navigator.geolocation.getCurrentPosition(resolve, reject);
		});
	}

	async function modalDisplayClubs(geo = 1) {
		if (membershipJsonLoad == null) {
			modalLoadJson(membershipJsonLang);
			membershipJsonLoad = true;
		}
		if (membershipJsonData != null) {
			//const jsonDataDiv = document.getElementById('membership-modal-list-club');
			//membershipJsonLang = jsonDataDiv.dataset.lang;
			modalCity = '';
			try {
				const permissionStatus = await navigator.permissions.query({ name: 'geolocation' });

				// Zpracování různých stavů oprávnění
				if (permissionStatus.state == "granted" || (permissionStatus.state == "prompt" && geo != 0) || geo == 2) {
					try {
						const currentLocation = await modalGetCurrentLocation();
						const { latitude: currentLat, longitude: currentLong } = currentLocation.coords;

						const placesWithDistance = membershipJsonData.map(place => {
							const { short_name, latitude, longitude } = place;
							const distance = calculateDistance(currentLat, currentLong, parseFloat(latitude), parseFloat(longitude));
							return {
								...place,
								distance: distance
							};
						});
						placesWithDistance.sort((a, b) => a.distance - b.distance);
						membershipJsonData = placesWithDistance;
					} catch (error) {
						console.error("Error getting current location:", error.message);
						console.log(error);
					}
				}
				if (permissionStatus.state == "granted"){
					document.getElementById("membership-modal-sortBtn");
				}

				// Naslouchání změnám stavu oprávnění
				permissionStatus.onchange = function () {
//					console.log('Geolocation permission state has changed to ', this.state);
					modalDisplayClubs();
				};

			} catch (error) {
				console.log('Nastala chyba při dotazu na stav oprávnění: ', error);
			}
			
			dataInner = '';
			membershipJsonData.forEach(item => {
				if(item.disabled != 1){
					if (modalCity != item.city) {
						dataInner += cityLayout.replace(/%%city%%/g, item.city);

						modalCity = item.city;
					}

					imageFile = item.image ? item.image : membershipImageFileUrl;
					repMembershipImageFileUrl = membershipImageFileUrl+'?replace';
					//dataInnerClub = item.timetable == ''?clubLayoutWithoutTimetable:clubLayout;
					dataInnerClub = clubLayout;
					
					dataInnerClub = dataInnerClub.replace(/%%city%%/g, item.city);
					dataInnerClub = dataInnerClub.replace(/%%keys%%/g, item.keys);
					dataInnerClub = dataInnerClub.replace(/%%club%%/g, item.short_name);
					dataInnerClub = dataInnerClub.replace(/%%brand%%/g, item.brand);
					dataInnerClub = dataInnerClub.replace(/__brand__/g, item.brand);
					//dataInnerClub = dataInnerClub.replace(/%%image%%/g, imageFile);
					dataInnerClub = dataInnerClub.replace(
					  new RegExp(repMembershipImageFileUrl.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "g"),
					  imageFile
					);
					dataInnerClub = dataInnerClub.replaceAll(/%%link%%/g, item.link);
					if (typeof replaceLink !== "undefined" && typeof replaceLink === "string"){
						dataInnerClub = dataInnerClub.replaceAll(replaceLink, item.link);
					}
					item.membership = item.link.replace(replaceMembership['from'], replaceMembership['to']);
					dataInnerClub = dataInnerClub.replaceAll(/%%membershiplink%%/g, item.membership);
					if (typeof replaceMembershipLink !== "undefined" && typeof replaceMembershipLink === "string"){
						dataInnerClub = dataInnerClub.replaceAll(replaceMembershipLink, item.membership);
					}
					dataInnerClub = dataInnerClub.replace(/%%place%%/g, item.place);
					dataInnerClub = dataInnerClub.replaceAll(/%%id%%/g, item.ID);
					dataInner += dataInnerClub;

					jsonDataDiv.innerHTML = dataInner;
				}
			});
			
			modalSearchInput.dispatchEvent(new Event('input'));
		} else if (membershipJsonData == null) {
			setTimeout(() => {
				modalDisplayClubs(geo);
			}, 300);
		}
	}
	modalDisplayClubs(0);

	/*
//	 MAIN MENU HOVER SHOW CLUBS 
	    const menuLinks = document.querySelectorAll('.is-style-main-menu .showclubs a');
    const searchClubs = document.getElementById('searchclubs');

    // Přidání nebo odebrání class 'onhover' na základě přítomnosti myši
    function toggleHoverClass(add) {
        searchClubs.classList.toggle('onhover', add);
		searchClubs.classList.toggle('onblur', true);
		if(!add){
			setTimeout(() => {
				searchClubs.classList.toggle('onblur', false);
			}, 1000);
		}
    }

    // Přidání hash 'searchclubs' do URL při kliknutí
    searchClubs.addEventListener('click', function(event) {
		if (event.target.closest("a")) {
			return;
		}
        window.location.hash = 'searchclubs';
		toggleHoverClass(false);
		const input = document.getElementById("membership-modal-search-input");
		if (input) {
			input.focus();
		}
    });

    // Přidání událostí na vstup a opuštění myši
    menuLinks.forEach(link => {
        link.addEventListener('mouseenter', () => toggleHoverClass(true));
        link.addEventListener('mouseleave', () => toggleHoverClass(false));
    });

    searchClubs.addEventListener('mouseenter', () => toggleHoverClass(true));
    searchClubs.addEventListener('mouseleave', () => toggleHoverClass(false));
	*/
}); 