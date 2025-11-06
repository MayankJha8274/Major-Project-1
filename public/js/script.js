(() => {
    "use strict";

    // Fetch all the forms we want to apply custom Bootstrap validation styles to
    const forms = document.querySelectorAll('.needs-validation');
    // Loop over them and prevent submission
    Array.from(forms).forEach(form => {
        form.addEventListener('submit', event => {
            // if invalid, prevent submit and show validation UI
            if (!form.checkValidity()) {
                event.preventDefault();
                event.stopPropagation();
            }
            // always add Bootstrap validation class to show feedback
            form.classList.add('was-validated');
        }, false);
    });
})();