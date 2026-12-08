function modalCheckHashChangeClub() {
	//console.log('open modal '+window.location.hash);
	if (window.location.hash.includes('club-')) {
		//console.log('open modal class');
		let modalboxclub = document.querySelector(window.location.hash+"[data-clubid]");
		if(modalboxclub){
			//console.log(modalboxclub.dataset.clubid);
			let jsonFileId = jsonFileClub+'?clubid='+modalboxclub.dataset.clubid;
			fetch(jsonFileId)
				.then(response => response.json())
				.then(data => {
					let item = data;
					let texttype = "";
					if (item.type && Array.isArray(data.type)) {
						let types = item.type.map(getLangClubList);
						texttype = types.join(", ");
					}
			getLangClub = getLangClubList('Club');
			cta_text = getLangClubList('cta_text');
			cta_url = getLangClubList('cta_url');
			cta_button = '';
			if(cta_url != '' && cta_text != ''){
				cta_url = cta_url.replace("%id%", item.ID);
				cta_url = cta_url.replace("%post_name%", item.slug);
				cta_button = `<div class="wp-block-buttons is-layout-flex wp-block-buttons-is-layout-flex">
									<div class="wp-block-button has-custom-font-size is-style-fill has-medium-font-size"><a class="wp-block-button__link wp-element-button" href="${cta_url}">${cta_text}</a></div>
								</div>`;
			}
			btn_next = '';
			btn_prev = '';/*
			if(clubIds.indexOf(window.location.hash.slice(1)) != -1){
				index = clubIds.indexOf(window.location.hash.slice(1), 0);
				if((index+1) < clubsLength){
					btn_next_text = getLangClubList('NEXT');
					url_next = clubIds[index+1];
					btn_next = `<a class="wp-block-button__link btn-next has-base-2-background-color has-background wp-element-button" href="#${url_next}" style="padding-top:0.3rem;padding-right:0.6rem;padding-bottom:0.3rem;padding-left:0.6rem">${btn_next_text}</a>`;
				}
				if((index-1) > -1){
					btn_prev_text = getLangClubList('PREV');
					url_prev = clubIds[index-1];
					btn_prev = `<a class="wp-block-button__link btn-prev has-base-2-background-color has-background wp-element-button" href="#${url_prev}" style="padding-top:0.3rem;padding-right:0.6rem;padding-bottom:0.3rem;padding-left:0.6rem">${btn_prev_text}</a>`;
				}
			}*/
			modalboxclub.innerHTML = `
	<p class="modalbox-close">
		<a href="#close">close</a>
	</p>
	<div class="wp-block-group modalbox-content-wrap alignwide has-global-padding is-layout-constrained wp-container-core-group-is-layout-22 wp-block-group-is-layout-constrained" style="margin-top:0;margin-bottom:0;padding-top:0;padding-right:0;padding-bottom:0;padding-left:0">
		<div class="wp-block-group modalbox-content has-contrast-color has-base-background-color has-text-color has-background has-link-color has-global-padding is-layout-constrained wp-container-core-group-is-layout-21 wp-block-group-is-layout-constrained" style="margin-top:0;margin-bottom:0;padding-top:0;padding-right:0;padding-bottom:0;padding-left:0">
			<div class="wp-block-group has-base-background-color has-background is-content-justification-space-between is-nowrap is-layout-flex wp-container-core-group-is-layout-17 wp-block-group-is-layout-flex wp-container-7 is-position-sticky" style="margin-top:0;margin-bottom:0;padding-top:var(--wp--preset--spacing--10);padding-right:var(--wp--preset--spacing--30);padding-bottom:var(--wp--preset--spacing--10);padding-left:var(--wp--preset--spacing--30)">
				<p class="is-style-default has-contrast-color has-text-color has-link-color has-medium-font-size">
					<strong>${getLangClub}</strong>
				</p>
				<div class="wp-block-buttons is-content-justification-center is-layout-flex wp-container-core-buttons-is-layout-7 wp-block-buttons-is-layout-flex">
					<div class="wp-block-button is-style-only-text">
						${btn_prev}${btn_next}<a class="wp-block-button__link has-base-2-background-color has-background wp-element-button" href="#close" style="padding-top:0.3rem;padding-right:0.6rem;padding-bottom:0.3rem;padding-left:0.6rem">✖</a>
					</div>
				</div>
			</div>
			<div class="wp-block-group alignwide has-global-padding is-layout-constrained wp-container-core-group-is-layout-20 wp-block-group-is-layout-constrained" style="margin-top:0;margin-bottom:0;padding-top:0;padding-right:0;padding-bottom:0;padding-left:0">
				<div class="wp-block-cover alignwide anim-image-zoom" style="margin-top:0;margin-bottom:0;padding-top:var(--wp--preset--spacing--30);padding-right:var(--wp--preset--spacing--30);padding-bottom:var(--wp--preset--spacing--30);padding-left:var(--wp--preset--spacing--30);min-height:80vh;aspect-ratio:unset;">
					<span aria-hidden="true" class="wp-block-cover__background has-background-dim wp-block-cover__gradient-background has-background-gradient" style="background:linear-gradient(90deg,rgb(0,0,0) 25%,rgba(0,0,0,0) 70%)"></span>
					<img decoding="async" class="wp-block-cover__image-background" alt="" src="${item.image}" style="object-position:50% 37%" data-object-fit="cover" data-object-position="50% 37%"/>
					<div class="wp-block-cover__inner-container has-global-padding is-layout-constrained wp-block-cover-is-layout-constrained">
						<div class="wp-block-group alignwide anim-start has-global-padding is-content-justification-left is-layout-constrained wp-container-core-group-is-layout-18 wp-block-group-is-layout-constrained" style="margin-bottom:10vh">
							<div class="wp-block-group alignwide anim-start has-global-padding is-content-justification-left is-layout-constrained wp-container-core-group-is-layout-16 wp-block-group-is-layout-constrained" style="margin-top:var(--wp--preset--spacing--30);margin-bottom:var(--wp--preset--spacing--30)">
								<h2 class="wp-block-heading has-xx-large-font-size">${item.full_name}</h2>
								<p>${item.place}</p>
								${item.about}
								${cta_button}
							</div>
						</div>
					</div>
				</div>
			</div>
		</div>
	</div>`;
						//console.log(item);
			})
			.catch(error => console.error('Error fetching JSON:', error));
			delete modalboxclub.dataset.clubid;
		}
	}
}

window.addEventListener("hashchange", function(){
	modalCheckHashChangeClub();
});
document.addEventListener("DOMContentLoaded", function(){
	clubIds = [];
	modalClubs = document.querySelectorAll(".modalbox[id^='club-']");
	modalClubs.forEach(element => {
		clubIds.push(element.id);
	});
	clubsLength = clubIds.length;
	modalCheckHashChangeClub();
});