document.addEventListener("DOMContentLoaded", function() {
    document.querySelectorAll("form.reservation-form").forEach(function(addreservation) {
        addreservation.addEventListener("submit", function(event) {
            event.preventDefault();

            var recaptchaElement = addreservation.querySelector("[name='recaptcha']");
            if (recaptchaElement) {
				let publicToken = recaptchaElement.getAttribute('data-recaptcha');
                grecaptcha.ready(function() {
                    grecaptcha.execute(publicToken, { action: 'submit' }).then(function(token) {
                        handleFormReservationSubmission(addreservation, token);
                    });
                });
            } else {
                handleFormReservationSubmission(addreservation, null); // No reCAPTCHA element, proceed without token
            }
        });

        addreservation.querySelectorAll('input').forEach(function(input) {
            input.addEventListener('change', function() {
                var str = this.value;
                str = str.replace(/[^\p{L}\p{N}\p{P}\p{Z}^$\n]/gu, '');
                this.value = str;
            });
        });
    });

    document.querySelectorAll(".checkbox-text").forEach(function(checkboxText) {
        checkboxText.addEventListener("click", function(event) {
            this.parentNode.classList.toggle('hiddenConsetText');
        });
    });
});

function handleFormReservationSubmission(addreservation, token) {
    var submitBtn = addreservation.querySelector('button[type=submit]');
    submitBtn.setAttribute('disabled', 'disabled');

    var agree = [];
    var checkboxInputs = addreservation.querySelectorAll(".checkbox-block input");
    var hasError = false;

    checkboxInputs.forEach(function(input) {
        if (input.hasAttribute("required")) {
            if (!input.checked) {
                input.parentNode.classList.add('error');
                hasError = true;
            }
        }
        if (input.checked) {
            agree.push(input.value);
        }
    });

    if (hasError) {
        submitBtn.removeAttribute('disabled');
        return false;
    }

    addreservation.classList.add('loading');

    var name = phone = phoneprefix = email = message = born = club = date = time = "";
	
    var eleEmail = addreservation.querySelector('[name="email"]');
	if (eleEmail){
		var email = eleEmail.value;
		if (typeof vgo === "function") {
			vgo('setEmail', email);
			vgo('process');
		}
	}

	var eleClub = addreservation.querySelector('[name="club"]');
	if (eleClub){
		var club = eleClub.value;
	}
	var eleData = addreservation.querySelector('[name="date"]');
	if (eleData){
		var date = eleData.value;
	}
	var eleTime = addreservation.querySelector('[name="time"]');
	if (eleTime){
		var time = eleTime.value;
	}
    var eleName = addreservation.querySelector('[name="name"]');
    if (eleName) {
        name = eleName.value;
    }
    var elePhone = addreservation.querySelector('[name="phone"]');
    if (elePhone) {
        phone = elePhone.value;
    }
    var elePhoneprefix = addreservation.querySelector('[name="phoneprefix"]');
    if (elePhoneprefix) {
        phoneprefix = elePhoneprefix.value;
    }
    var eleMessage = addreservation.querySelector('[name="message"]');
    if (eleMessage) {
        message = eleMessage.value;
    }
    var eleYear = addreservation.querySelector('[name="year"]');
    if (eleYear) {
        var eleMonth = addreservation.querySelector('[name="month"]');
        var eleDay = addreservation.querySelector('[name="day"]');
        var year = eleYear.value;
        var month = eleMonth.value;
        month = month < 10 ? '0' + month : month;
        var day = eleDay.value;
        day = day < 10 ? '0' + day : day;
        born = year + ' ' + month + ' ' + day;
    }
    var form = addreservation.querySelector('[name="form"]') ? addreservation.querySelector('[name="form"]').value : null;
    var ajaxurl = addreservation.getAttribute('action');
    var nonce = addreservation.getAttribute('data-nonce');
    var lang = addreservation.getAttribute('data-lang');
    addreservation.querySelectorAll('.error').forEach(function(element) {
        element.classList.remove('error');
    });

    var formData = new FormData();
    formData.append('action', 'formfactory_free_pass_ajax_request');
    formData.append('club', club);
    formData.append('date', date);
    formData.append('time', time);
    formData.append('name', name);
    formData.append('phone', phone);
    formData.append('phoneprefix', phoneprefix);
    formData.append('email', email);
    formData.append('born', born);
    formData.append('message', message);
    formData.append('agree', agree.join(','));
    formData.append('form', form);
    if (token) {
        formData.append('grecaptcha', token);
    }
    formData.append('nonce', nonce);
    formData.append('lang', lang);

    fetch(ajaxurl, {
        method: "post",
        body: formData
    })
    .then(function(response) {
        return response.text();
    })
    .then(function(data) {
        data = data.trim();
        if (data == "true") {
            addreservation.classList.add('success');
            addreservation.querySelector(".formfields").remove();
        } else if (data.indexOf("error-counting") !== -1) {
            addreservation.classList.add('counting');
            addreservation.querySelector(".formfields").remove();
        } else if (data.indexOf("error") !== -1) {
            addreservation.classList.add('error');
            addreservation.querySelector(".formfields").remove();
        } else {
            var err;
            if (data.indexOf(",") !== -1) {
                err = data.split(",");
            } else {
                err = [data];
            }
            err.forEach(function(errone) {
				if(addreservation.querySelector("[name='" + errone + "']")){
					addreservation.querySelector("[name='" + errone + "']").parentNode.classList.add('error');
				}
            });
            submitBtn.removeAttribute('disabled');
        }
        addreservation.classList.remove('loading');
    })
    .catch(function(error) {
        console.error(error);
        submitBtn.removeAttribute('disabled');
        addreservation.classList.remove('loading');
    });
}
document.addEventListener("DOMContentLoaded", function() {
    var reservationForms = document.querySelectorAll('form.reservation-form');

    reservationForms.forEach(function(form) {
        var clubElement = form.querySelector('[name="club"]');
        var dateElement = form.querySelector('[name="date"]');
        var formElement = form.querySelector('[name="form"]');
        var timeElement = form.querySelector('[name="time"]');
        var reservationElement = form;

        function handleClubChange(event) {
            event.preventDefault();
            var club = clubElement.value;
            var form = formElement.value;
			if(dateElement){
				dateElement.innerHTML = '<option value="">' + dateElement.dataset.default + '</option>';
				timeElement.innerHTML = '<option value="">' + timeElement.dataset.default + '</option>';
				dateElement.setAttribute('disabled', 'disabled');
				timeElement.setAttribute('disabled', 'disabled');
			}

            if (club !== "") {
                reservationElement.parentNode.classList.add('loading');
                var ajaxurl = reservationElement.getAttribute('action');
                var nonce = reservationElement.dataset.nonce;
                var lang = reservationElement.dataset.lang;
                var now = new Date().getTime();
                reservationElement.querySelectorAll('label').forEach(function(label) {
                    label.classList.remove('error');
                });

                fetch(ajaxurl, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/x-www-form-urlencoded'
                    },
                    body: new URLSearchParams({
                        'action': 'formfactory_reservation_ajax_request',
                        'club': club,
                        'nonce': nonce,
                        'lang': lang,
                        'getdate': 1,
                        'now': now,
                        'form': form,
                        'page': window.location.href
                    })
                })
                .then(response => response.text())
                .then(data => {
                    reservationElement.parentNode.classList.remove('loading');
                    if (data !== "notclub" && data !== "notdate") {
                        dateElement.innerHTML = data;
                        dateElement.removeAttribute('disabled');
                    } else {
                        var err = data.indexOf(",") !== -1 ? data.split(",") : [data];
                        err.forEach(function(errone) {
                            form.querySelector('#' + errone).parentNode.classList.add('error');
                        });
                    }
                })
                .catch(error => console.log(error));
            }
        }

        function handleDateChange(event) {
            event.preventDefault();
            var club = clubElement.value;
            var date = dateElement.value;
            var form = formElement.value;

            timeElement.innerHTML = '<option value="">' + timeElement.dataset.default + '</option>';
            timeElement.setAttribute('disabled', 'disabled');

            if (club !== "" && date !== "") {
                reservationElement.parentNode.classList.add('loading');
                var ajaxurl = reservationElement.getAttribute('action');
                var nonce = reservationElement.dataset.nonce;
                var lang = reservationElement.dataset.lang;
                var now = new Date().getTime();
                reservationElement.querySelectorAll('label').forEach(function(label) {
                    label.classList.remove('error');
                });

                fetch(ajaxurl, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/x-www-form-urlencoded'
                    },
                    body: new URLSearchParams({
                        'action': 'formfactory_reservation_ajax_request',
                        'club': club,
                        'nonce': nonce,
                        'lang': lang,
                        'date': date,
                        'gettime': 1,
                        'now': now,
                        'form': form,
                        'page': window.location.href
                    })
                })
                .then(response => response.text())
                .then(data => {
                    reservationElement.parentNode.classList.remove('loading');
                    if (data !== "notclub" && data !== "notdate") {
                        timeElement.innerHTML = data;
                        timeElement.removeAttribute('disabled');
                    } else {
                        var err = data.indexOf(",") !== -1 ? data.split(",") : [data];
                        err.forEach(function(errone) {
                            form.querySelector('#' + errone).parentNode.classList.add('error');
                        });
                    }
                })
                .catch(error => console.log(error));
            } else if (club === "") {
                dateElement.innerHTML = '<option value="">' + dateElement.dataset.default + '</option>';
                dateElement.setAttribute('disabled', 'disabled');
            }
        }
		if(clubElement){
        	clubElement.addEventListener("change", handleClubChange);
        	handleClubChange(new Event('change'));
		}
		if(dateElement){
        	dateElement.addEventListener("change", handleDateChange);
			handleDateChange(new Event('change'));
		}
    });
});
