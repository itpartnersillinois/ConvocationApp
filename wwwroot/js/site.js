var keyboardEvent = document.createEvent("KeyboardEvent");
var initMethod = typeof keyboardEvent.initKeyboardEvent !== 'undefined' ? "initKeyboardEvent" : "initKeyEvent";

function reset() {
    document.getElementById("student").textContent = '';
    document.getElementById("degree").textContent = '';
    document.getElementById("program").textContent = '';
    document.getElementById('image').setAttribute('src', '');
    document.getElementById("netid").textContent = '';
    document.getElementById("information").textContent = '';
    document.getElementById("partial").textContent = '';
    document.querySelector(".student-list").style.display = 'block';
    document.querySelector(".student-option").style.display = 'none';
    document.querySelector('.autocomplete-wrapper input').focus();
    document.querySelector('.autocomplete-wrapper input').value = '';
    keyboardEvent[initMethod]("keydown", true, true, window, false, false, false, false, 46, 0);
    document.dispatchEvent(keyboardEvent);
    html5QrcodeScanner.render(onScanSuccess);
    return false;
}

function accept() {
    var netid = document.getElementById("netid").textContent;
    if (netid !== '') {
        fetch('/api/attendee/MarkAsAttended?id=' + netid, {
            method: 'POST',
            headers: { 'Content-type': 'application/x-www-form-urlencoded; charset=UTF-8' }
        });
        reset();
    }
}

function displayProfile(data) {
    document.getElementById('autocomplete-overlay').value = '';
    if (data.Name === null || data.Name === '') {
        document.getElementById("information").textContent = `NetID/UIN '${data.NetId}' not found`;
    } else {
        document.getElementById("student").textContent = data.Name;
        document.getElementById("degree").textContent = data.Notes;
        document.getElementById("program").textContent = data.Program;
        if (data.DatePickedUpString === null || data.DatePickedUpString === '') {
            document.getElementById("information").textContent = 'Ready to pick up';
        } else {
            document.getElementById("information").textContent = `Already picked up: ${data.DatePickedUpString}`;
        }
        if (data.UsePartial != null && data.UsePartial) {
            document.getElementById("partial").textContent = `Use partial swag bag`;
        }
    }
    document.getElementById('image').setAttribute('src', data.ImageString);
    document.getElementById("netid").textContent = data.NetId;
    document.querySelector(".student-list").style.display = 'none';
    document.querySelector(".student-option").style.display = 'block';
}

function process(confirmed) {
    processName(confirmed);
}

function processName(name) {
    if (name !== undefined && name !== '') {
        fetch('/api/attendee/GetAttendee?id=' + name, {
            method: 'POST',
            headers: { 'Content-type': 'application/x-www-form-urlencoded; charset=UTF-8' }
        }).then(res => res.json()).then(data => { displayProfile(data); });
    }
}

function suggest(query, populateResults) {
    fetch('/api/attendee/GetAttendeeList?id=' + query, {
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
    placeholder: 'Enter NetID, swipe i-card, or scan',
    onConfirm: process
});

function interpret(e) {
    if (e.code === 'Enter') {
        var entry = document.querySelector('.autocomplete-wrapper input').value;
        if (!entry.startsWith(';')) {
            process(entry);
        } else {
            document.querySelector('.autocomplete-wrapper input').value = '';
        }
        return false;
    }
}

function onScanSuccess(decodedText, decodedResult) {
    processName(decodedText)
    html5QrcodeScanner.clear();
}

var html5QrcodeScanner = new Html5QrcodeScanner("reader", { fps: 10, qrbox: 250 });
html5QrcodeScanner.render(onScanSuccess);

document.querySelector('.autocomplete-wrapper input').addEventListener('keydown', interpret);
document.getElementById('cancel').addEventListener('click', reset);
document.getElementById('accept').addEventListener('click', accept);
document.getElementById('go').addEventListener('click', function () { processName(document.querySelector('.autocomplete-wrapper input').value); });
document.querySelector('.autocomplete-wrapper input').focus();