var keyboardEvent = document.createEvent("KeyboardEvent");
var initMethod = typeof keyboardEvent.initKeyboardEvent !== 'undefined' ? "initKeyboardEvent" : "initKeyEvent";

function displayProfile(value) {
    document.getElementById('autocomplete-overlay').value = '';
    if (value == '') {
        document.getElementById("status").textContent = `NetID/UIN not found`;
    } else {
        document.getElementById("status").textContent = `Your personalized sign should appear soon!`;
    }
}
function processName(name, usePicture) {
    if (name !== undefined && name !== '') {
        const params = new URLSearchParams(window.location.search);
        let signName = params.get('signName') || 'default';

        fetch(`/api/attendee/SetSign?sign=${signName}&id=${name}&usePicture=${usePicture}`, {
            method: 'POST',
            headers: { 'Content-type': 'application/x-www-form-urlencoded; charset=UTF-8' }
        }).then(data => { displayProfile(data); });
    }
}

function suggest(query, populateResults) {
    fetch('/api/attendee/GetAttendeeListFull?id=' + query, {
        method: 'POST',
        headers: { 'Content-type': 'application/x-www-form-urlencoded; charset=UTF-8' }
    }).then(res => res.json()).then(data => { populateResults(data); });
}

accessibleAutocomplete({
    displayMenu: 'overlay',
    element: document.querySelector('#tt-overlay'),
    id: 'autocomplete-overlay',
    minLength: 2,
    autoselect: false,
    confirmOnBlur: false,
    defaultValue: '',
    source: suggest,
    showNoOptionsFound: false,
    placeholder: 'Enter NetID',
});

document.getElementById('go').addEventListener('click', function () { processName(document.querySelector('.autocomplete-wrapper input').value, true); });
document.getElementById('go2').addEventListener('click', function () { processName(document.querySelector('.autocomplete-wrapper input').value, false); });
document.querySelector('.autocomplete-wrapper input').focus();