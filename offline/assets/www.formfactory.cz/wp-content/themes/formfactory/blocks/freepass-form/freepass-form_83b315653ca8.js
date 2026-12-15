document.addEventListener("DOMContentLoaded", function() {
	const selectBox = document.querySelector("select[name='club']");
    if (selectBox) {
        selectBox.addEventListener("change", function () {
            selectedValue = selectBox.value;
			console.log(selectedValue);
            elements = document.querySelectorAll(".checkbox-block");
            elements.forEach(element => {
                    element.classList.add("hidden-consent");
            });
            elements = document.querySelectorAll(".checkbox-block[data-clubs*='"+selectedValue+"']");
			console.log(".checkbox-block[data-clubs*='"+selectedValue+"']");
            elements.forEach(element => {
                    element.classList.remove("hidden-consent");
            });
            elements = document.querySelectorAll(".checkbox-block input[type='checkbox']");
            elements.forEach(element => {
                element.removeAttribute("disabled");
            });
            elements = document.querySelectorAll(".hidden-consent input[type='checkbox']");
            elements.forEach(element => {
                element.setAttribute("disabled", "");
            });
        });
    }
    document.querySelectorAll("form.freepass-form").forEach(function(addfreepassform) {
        addfreepassform.addEventListener("submit", function(event) {
            event.preventDefault();

            var recaptchaElement = addfreepassform.querySelector("[name='recaptcha']");
            if (recaptchaElement) {
				let publicToken = recaptchaElement.getAttribute('data-recaptcha');
                grecaptcha.ready(function() {
                    grecaptcha.execute(publicToken, { action: 'submit' }).then(function(token) {
                        handleFreepassFormSubmission(addfreepassform, token);
                    });
                });
            } else {
                handleFreepassFormSubmission(addfreepassform, null); // No reCAPTCHA element, proceed without token
            }
        });

        addfreepassform.querySelectorAll('input:not([type="password"])').forEach(function(input) {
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

function handleFreepassFormSubmission(addfreepassform, token) {
    var submitBtn = addfreepassform.querySelector('button[type=submit]');
    submitBtn.setAttribute('disabled', 'disabled');

    var agree = [];
    var checkboxInputs = addfreepassform.querySelectorAll(".checkbox-block:not(.hidden-consent) input");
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

    addfreepassform.classList.add('loading');

    var name = phone = phoneprefix = email = password = year = month = day = club = card = gender = "";
	
    var eleEmail = addfreepassform.querySelector('[name="email"]');
	if (eleEmail){
		var email = eleEmail.value;
		if (typeof vgo === "function") {
			vgo('setEmail', email);
			vgo('process');
		}
	}

	var eleClub = addfreepassform.querySelector('[name="club"]');
	if (eleClub){
		var club = eleClub.value;
	}
    var eleName = addfreepassform.querySelector('[name="name"]');
    if (eleName) {
        name = eleName.value;
    }
    var elePhone = addfreepassform.querySelector('[name="phone"]');
    if (elePhone) {
        phone = elePhone.value;
    }
    var elePhoneprefix = addfreepassform.querySelector('[name="phoneprefix"]');
    if (elePhoneprefix) {
        phoneprefix = elePhoneprefix.value;
    }
    var eleCard = addfreepassform.querySelector('[name="card"]');
    if (eleCard) {
        card = eleCard.value;
    }
    var elePassword = addfreepassform.querySelector('[name="password"]');
    if (elePassword) {
        password = elePassword.value;
    }
    var eleGender = addfreepassform.querySelector('[name="gender"]');
    if (eleGender) {
        gender = eleGender.value;
    }
    var eleYear = addfreepassform.querySelector('[name="year"]');
    if (eleYear) {
        var year = eleYear.value;
    }
    var eleMonth = addfreepassform.querySelector('[name="month"]');
    if (eleMonth) {
        var month = eleMonth.value;
        month = month < 10 ? '0' + month : month;
    }
    var eleDay = addfreepassform.querySelector('[name="day"]');
    if (eleDay) {
        var day = eleDay.value;
        day = day < 10 ? '0' + day : day;

    }
    var form = addfreepassform.querySelector('[name="form"]') ? addfreepassform.querySelector('[name="form"]').value : null;
    var ajaxurl = addfreepassform.getAttribute('action');
    var nonce = addfreepassform.getAttribute('data-nonce');
    var lang = addfreepassform.getAttribute('data-lang');
	addfreepassform.classList.remove('consents');
    addfreepassform.querySelectorAll('.error').forEach(function(element) {
        element.classList.remove('error');
    });

    var formData = new FormData();
    formData.append('action', 'formfactory_free_pass_ajax_request');
    formData.append('club', club);
    formData.append('name', name);
    formData.append('phone', phone);
    formData.append('phoneprefix', phoneprefix);
    formData.append('email', email);
    formData.append('year', year);
    formData.append('month', month);
    formData.append('day', day);
    formData.append('gender', gender);
    formData.append('card', card);
    formData.append('password', password);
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
        if (data === "true" || data === "copy") {
            if (data === "true") {
                addfreepassform.classList.add('success');
            }
            if (data === "copy") {
                addfreepassform.classList.add('copy');
            }
            addfreepassform.querySelector(".formfields").remove();
        } else if (data === "consents") {
            addfreepassform.classList.add('consents');
        }  else if (data.indexOf("error") !== -1) {
            addfreepassform.classList.add('error');
            addfreepassform.querySelector(".formfields").remove();
        } else {
            var err;
            if (data.indexOf(",") !== -1) {
                err = data.split(",");
            } else {
                err = [data];
            }
            err.forEach(function(errone) {
				if(addfreepassform.querySelector("[name='" + errone + "']")){
					addfreepassform.querySelector("[name='" + errone + "']").parentNode.classList.add('error');
				}
            });
            submitBtn.removeAttribute('disabled');
        }
        addfreepassform.classList.remove('loading');
    })
    .catch(function(error) {
        console.error(error);
        submitBtn.removeAttribute('disabled');
        addfreepassform.classList.remove('loading');
    });
}
