// Example starter JavaScript for disabling form submissions if there are invalid fields
(function () {
  'use strict'

  // Fetch all the forms we want to apply custom Bootstrap validation styles to
  // var forms = document.querySelectorAll('.needs-validation')

  // Loop over them and prevent submission
  // Array.prototype.slice.call(forms)
  //   .forEach(function (form) {
  //     form.addEventListener('submit', function (event) {
  //       if (!form.checkValidity()) {
  //         event.preventDefault()
  //         event.stopPropagation()
  //       }

  //       form.classList.add('was-validated')
  //     }, false)
  //   })
})()

function showFields(fieldId) {
  document.getElementById('cardFields').classList.add('d-none');
  document.getElementById('onlineFields').classList.add('d-none');
  document.getElementById('creditCardFields').classList.add('d-none');
  document.getElementById(fieldId).classList.remove('d-none');
}
function toggleNameInput() {
  const nameInput = document.getElementById('nameInput');
  nameInput.classList.toggle('d-none', document.getElementById('checkbox').checked);
}
