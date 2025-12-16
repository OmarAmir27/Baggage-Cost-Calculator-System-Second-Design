
const EXTRA_BAG_COST = 1000;
const EXTRA_WEIGHT_COST = 50;

let passenger = {
    firstName: '',
    familyName: '',
    passengerType: '',
    allowedBags: 0,
    allowedWeight: 0,
    handLuggagePieces: 0,
    actualBags: 0,
    bagWeights: [],
    totalWeight: 0,
    extraBags: 0,
    extraWeight: 0,
    totalCost: 0
};

let currentStep = 1;
let selectedTypeIndex = 0;

function updateProgress() {
    const progress = (currentStep / 4) * 100;
    document.getElementById('progressFill').style.width = progress + '%';
}

function showStep(step) {
    document.querySelectorAll('.step').forEach(s => s.classList.remove('active'));
    document.getElementById('step' + step).classList.add('active');
    currentStep = step;
    updateProgress();
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function validateName(name) {
    if (!name || name.length < 2) return false;

    const regex = /^[a-zA-Z]+$/;
    return regex.test(name);
}

function nextStep(step) {
    if (step === 1) {
        const firstName = document.getElementById('firstName').value.trim();
        const familyName = document.getElementById('familyName').value.trim();
        
        let isValid = true;

        if (!validateName(firstName)) {
            document.getElementById('firstNameError').style.display = 'block';
            isValid = false;
        } else {
            document.getElementById('firstNameError').style.display = 'none';
        }

        if (!validateName(familyName)) {
            document.getElementById('familyNameError').style.display = 'block';
            isValid = false;
        } else {
            document.getElementById('familyNameError').style.display = 'none';
        }

        if (isValid) {
            passenger.firstName = firstName;
            passenger.familyName = familyName;
            showStep(2);
        }
    } else if (step === 2) {
        if (selectedTypeIndex > 0) {
            showStep(3);
        }
    }
}

function prevStep(step) {
    showStep(step - 1);
}

function selectType(type) {
    document.querySelectorAll('.passenger-type').forEach(t => t.classList.remove('selected'));
    event.target.closest('.passenger-type').classList.add('selected');
    selectedTypeIndex = type;

    const types = [
        { name: 'Business Class', bags: 1, weight: 32, hand: 2 },
        { name: 'Economy Class', bags: 1, weight: 23, hand: 1 },
        { name: 'Business Class - Star Membership', bags: 2, weight: 32, hand: 2 },
        { name: 'Economy Class - Star Membership', bags: 2, weight: 23, hand: 1 },
        { name: 'Business Class - Normal Membership', bags: 2, weight: 32, hand: 1 }
    ];

    const selected = types[type - 1];
    passenger.passengerType = selected.name;
    passenger.allowedBags = selected.bags;
    passenger.allowedWeight = selected.weight;
    passenger.handLuggagePieces = selected.hand;

    document.getElementById('nextStep2Btn').disabled = false;
}

function validateNumberInput(value, min, max) {
    const num = parseFloat(value);
    return !isNaN(num) && num >= min && num <= max;
}

function updateBagInputs() {
    let numBags = document.getElementById('numBags').value;
    
    // Validate number of bags input
    if (numBags === '' || numBags < 0 || numBags > 10 || isNaN(numBags)) {
        if (numBags !== '') {
            alert('Error: Number of bags must be between 0 and 10');
            document.getElementById('numBags').value = 0;
        }
        numBags = 0;
    }
    
    numBags = parseInt(numBags);
    const container = document.getElementById('baggageInputs');
    container.innerHTML = '';

    passenger.actualBags = numBags;
    passenger.bagWeights = [];

    if (numBags > 0) {
        for (let i = 1; i <= numBags; i++) {
            const div = document.createElement('div');
            div.className = 'bag-weight-input';
            div.id = 'bagContainer' + i;
            div.innerHTML = `
                <label>Bag #${i}:</label>
                <input type="number" id="bag${i}" min="0" max="50" step="0.1" placeholder="Weight (kg)" value="0" onblur="validateBagWeight(${i})">
                <span>kg</span>
                <span class="error-message" id="bagError${i}" style="margin-left: 10px; display: none;">Must be 0-50 kg</span>
            `;
            container.appendChild(div);
        }
    }
}

function validateBagWeight(bagNum) {
    const input = document.getElementById('bag' + bagNum);
    const error = document.getElementById('bagError' + bagNum);
    const value = parseFloat(input.value);
    
    if (isNaN(value) || value < 0 || value > 50) {
        error.style.display = 'inline';
        input.style.borderColor = '#dc3545';
        return false;
    } else {
        error.style.display = 'none';
        input.style.borderColor = '#e0e0e0';
        return true;
    }
}

function calculateAndShow() {
    // Validate all bag weights before calculating
    let allValid = true;
    for (let i = 1; i <= passenger.actualBags; i++) {
        if (!validateBagWeight(i)) {
            allValid = false;
        }
    }

    if (!allValid) {
        alert('Error: Please enter valid weights for all bags (0-50 kg)');
        return;
    }

    passenger.bagWeights = [];
    passenger.totalWeight = 0;

    for (let i = 1; i <= passenger.actualBags; i++) {
        const weight = parseFloat(document.getElementById('bag' + i).value) || 0;
        passenger.bagWeights.push(weight);
        passenger.totalWeight += weight;
    }

    // Calculate extra bags (bags beyond allowance)
    passenger.extraBags = Math.max(0, passenger.actualBags - passenger.allowedBags);

    // Calculate extra weight (correct logic from C++ code)
    // Total allowed weight = allowedBags * allowedWeight per bag
    passenger.extraWeight = 0.0;
    const allowedTotalWeight = passenger.allowedBags * passenger.allowedWeight;
    
    // If total weight exceeds allowed total weight, charge for the difference
    if (passenger.totalWeight > allowedTotalWeight) {
        passenger.extraWeight = passenger.totalWeight - allowedTotalWeight;
    }

    // Calculate total cost
    const extraBagsCost = passenger.extraBags * EXTRA_BAG_COST;
    const extraWeightCost = passenger.extraWeight * EXTRA_WEIGHT_COST;
    passenger.totalCost = extraBagsCost + extraWeightCost;

    displayTicket();
    showStep(4);
}

function displayTicket() {
    const ticket = document.getElementById('ticket');
    ticket.innerHTML = `
        <div class="ticket-header">
            <h2>✈️ EGYPTAIR - TICKET</h2>
            <p>Boarding Pass & Cost Summary</p>
        </div>

        <div class="ticket-section">
            <div class="ticket-section-title">Passenger Details</div>
            <div class="ticket-row">
                <span>Name:</span>
                <span><strong>${passenger.firstName} ${passenger.familyName}</strong></span>
            </div>
            <div class="ticket-row">
                <span>Type:</span>
                <span>${passenger.passengerType}</span>
            </div>
        </div>

        <div class="ticket-section">
            <div class="ticket-section-title">Baggage Allowances</div>
            <div class="ticket-row">
                <span>Checked Baggage:</span>
                <span>${passenger.allowedBags} bag(s) × ${passenger.allowedWeight} kg</span>
            </div>
            <div class="ticket-row">
                <span>Hand Luggage:</span>
                <span>${passenger.handLuggagePieces} piece(s) × 8 kg</span>
            </div>
            <div class="ticket-row">
                <span>Max Dimensions:</span>
                <span>158 cm / 62 in (checked), 118 cm (hand)</span>
            </div>
        </div>

        <div class="ticket-section">
            <div class="ticket-section-title">Actual Baggage</div>
            <div class="ticket-row">
                <span>Checked Bags:</span>
                <span>${passenger.actualBags} piece(s)</span>
            </div>
            <div class="ticket-row">
                <span>Total Weight:</span>
                <span>${passenger.totalWeight.toFixed(1)} kg</span>
            </div>
        </div>

        <div class="ticket-section">
            <div class="ticket-section-title">Extra Charges Breakdown</div>
            <div class="ticket-row">
                <span>Extra Bags:</span>
                <span>${passenger.extraBags} × ${EXTRA_BAG_COST} EGP = ${passenger.extraBags * EXTRA_BAG_COST} EGP</span>
            </div>
            <div class="ticket-row">
                <span>Extra Weight:</span>
                <span>${passenger.extraWeight.toFixed(1)} kg × ${EXTRA_WEIGHT_COST} EGP = ${Math.round(passenger.extraWeight * EXTRA_WEIGHT_COST)} EGP</span>
            </div>
        </div>

        <div class="total-cost">
            <h3>TOTAL COST</h3>
            <div class="amount">${Math.round(passenger.totalCost)} EGP</div>
        </div>
    `;
}

function resetSystem() {
    passenger = {
        firstName: '',
        familyName: '',
        passengerType: '',
        allowedBags: 0,
        allowedWeight: 0,
        handLuggagePieces: 0,
        actualBags: 0,
        bagWeights: [],
        totalWeight: 0,
        extraBags: 0,
        extraWeight: 0,
        totalCost: 0
    };

    selectedTypeIndex = 0;
    document.getElementById('firstName').value = '';
    document.getElementById('familyName').value = '';
    document.getElementById('numBags').value = '0';
    document.getElementById('baggageInputs').innerHTML = '';
    document.getElementById('nextStep2Btn').disabled = true;
    document.querySelectorAll('.passenger-type').forEach(t => t.classList.remove('selected'));
    
    showStep(1);
}

function printTicket() {
    window.print();
}
// Initialize
updateProgress();
