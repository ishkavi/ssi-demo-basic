// ===========================
// SSI Demo - Main JavaScript
// ===========================

// State Management
const state = {
    currentStep: 1,
    schemaCreated: false,
    credDefCreated: false,
    revRegCreated: false,
    connectionEstablished: false,
    credentialIssued: false,
    credentialRevoked: false,
    proofRequested: false,
    proofShared: false,
    proofVerified: false,
    employeeData: {
        name: '',
        company: 'Electronics Company',
        division: '',
        jobTitle: '',
        issuedDate: ''
    },
    connectionId: null,
    credentialId: null
};

// Mock Blockchain/Ledger
const mockLedger = {
    schemas: [],
    credentialDefinitions: [],
    revocationRegistries: [],
    
    addSchema(schema) {
        this.schemas.push(schema);
        return schema.id;
    },
    
    addCredDef(credDef) {
        this.credentialDefinitions.push(credDef);
        return credDef.id;
    },
    
    addRevReg(revReg) {
        this.revocationRegistries.push(revReg);
        return revReg.id;
    }
};

// ===========================
// Utility Functions
// ===========================

function logEvent(message, type = 'info') {
    const eventLog = document.getElementById('eventLog');
    const timestamp = new Date().toLocaleTimeString();
    
    const logEntry = document.createElement('div');
    logEntry.className = `log-entry ${type}`;
    logEntry.innerHTML = `
        <span class="log-time">${timestamp}</span>
        <span class="log-message">${message}</span>
    `;
    
    eventLog.appendChild(logEntry);
    eventLog.scrollTop = eventLog.scrollHeight;
}

function showToast(message, type = 'info') {
    const toastContainer = document.getElementById('toastContainer');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    
    toastContainer.appendChild(toast);
    
    setTimeout(() => {
        toast.remove();
    }, 4000);
}

function updateProgress(step) {
    state.currentStep = step;
    
    document.querySelectorAll('.progress-step').forEach((stepEl, index) => {
        const stepNumber = index + 1;
        stepEl.classList.remove('active', 'completed');
        
        if (stepNumber < step) {
            stepEl.classList.add('completed');
        } else if (stepNumber === step) {
            stepEl.classList.add('active');
        }
    });
}

function showElement(id) {
    const element = document.getElementById(id);
    if (element) {
        element.classList.remove('hidden');
    }
}

function hideElement(id) {
    const element = document.getElementById(id);
    if (element) {
        element.classList.add('hidden');
    }
}

function showStatus(elementId, message, type) {
    const statusEl = document.getElementById(elementId);
    if (statusEl) {
        statusEl.textContent = message;
        statusEl.className = `status-message ${type} show`;
    }
}

function setWalletState(stateName) {
    document.querySelectorAll('.wallet-state').forEach(state => {
        state.classList.remove('active');
        state.classList.add('hidden');
    });
    
    const activeState = document.getElementById(stateName);
    if (activeState) {
        activeState.classList.remove('hidden');
        activeState.classList.add('active');
    }
}

function setVerifierState(stateName) {
    document.querySelectorAll('.verifier-state').forEach(state => {
        state.classList.remove('active');
        state.classList.add('hidden');
    });
    
    const activeState = document.getElementById(stateName);
    if (activeState) {
        activeState.classList.remove('hidden');
        activeState.classList.add('active');
    }
}

function generateId() {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
        const r = Math.random() * 16 | 0;
        const v = c === 'x' ? r : (r & 0x3 | 0x8);
        return v.toString(16);
    });
}

function delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

// ===========================
// Step 1: Create Schema
// ===========================

document.getElementById('createSchemaBtn').addEventListener('click', async function() {
    const btn = this;
    btn.disabled = true;
    btn.textContent = 'Creating Schema...';
    
    logEvent('Creating employee credential schema...', 'info');
    
    await delay(1500);
    
    const schemaId = generateId();
    const schema = {
        id: schemaId,
        name: 'Employee-Credential',
        version: '1.0',
        attributes: ['Name', 'Company', 'Division', 'Job Title'],
        createdAt: new Date().toISOString()
    };
    
    mockLedger.addSchema(schema);
    state.schemaCreated = true;
    
    btn.textContent = '✓ Schema Created';
    showStatus('schemaStatus', '✓ Schema successfully written to ledger', 'success');
    logEvent('Schema created on ledger: ' + schemaId, 'success');
    
    await delay(500);
    showElement('credDefSection');
    
    // Auto-scroll to next section
    document.getElementById('credDefSection').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
});

// ===========================
// Step 2: Create Credential Definition
// ===========================

document.getElementById('createCredDefBtn').addEventListener('click', async function() {
    const btn = this;
    btn.disabled = true;
    btn.textContent = 'Creating Credential Definition...';
    
    logEvent('Creating credential definition with revocation support...', 'info');
    
    await delay(1500);
    
    const credDefId = generateId();
    const credDef = {
        id: credDefId,
        schemaId: mockLedger.schemas[0].id,
        tag: 'Certificate-of-Employment',
        revocationSupported: true,
        createdAt: new Date().toISOString()
    };
    
    mockLedger.addCredDef(credDef);
    state.credDefCreated = true;
    
    btn.textContent = '✓ Credential Definition Created';
    showStatus('credDefStatus', '✓ Credential definition created with revocation support', 'success');
    logEvent('Credential definition created: ' + credDefId, 'success');
    
    await delay(1000);
    
    // Auto-create revocation registry
    logEvent('Creating revocation registry...', 'info');
    await delay(1000);
    
    const revRegId = generateId();
    const revReg = {
        id: revRegId,
        credDefId: credDefId,
        maxCredNum: 1000,
        createdAt: new Date().toISOString()
    };
    
    mockLedger.addRevReg(revReg);
    state.revRegCreated = true;
    
    logEvent('Revocation registry created: ' + revRegId, 'success');
    showToast('Setup complete! Ready to issue credentials.', 'success');
    
    await delay(500);
    showElement('issueSection');
    updateProgress(2);
    
    document.getElementById('issueSection').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
});

// ===========================
// Step 3: Generate Connection & Issue Credential
// ===========================

document.getElementById('generateConnectionBtn').addEventListener('click', async function() {
    const name = document.getElementById('employeeName').value;
    const division = document.getElementById('employeeDivision').value;
    const jobTitle = document.getElementById('employeeJobTitle').value;
    
    if (!name || !division || !jobTitle) {
        showToast('Please fill all fields', 'error');
        return;
    }
    
    state.employeeData.name = name;
    state.employeeData.division = division;
    state.employeeData.jobTitle = jobTitle;
    
    const btn = this;
    btn.disabled = true;
    btn.textContent = 'Generating QR Code...';
    
    logEvent('Generating connection invitation for ' + name + '...', 'info');
    
    await delay(1000);
    
    state.connectionId = generateId();
    
    // Show QR code
    const qrCode = document.getElementById('qrCode');
    qrCode.textContent = '📱';
    qrCode.style.fontSize = '4rem';
    
    showElement('qrCodeContainer');
    logEvent('Connection QR code generated', 'success');
    showToast('QR code ready! Alice should scan it.', 'info');
    
    btn.textContent = '✓ QR Code Generated';
    
    // Update wallet to show connection option
    setWalletState('walletConnected');
});

document.getElementById('scanQRBtn').addEventListener('click', async function() {
    const btn = this;
    btn.disabled = true;
    btn.textContent = 'Scanning...';
    
    logEvent('Alice scanning QR code...', 'info');
    
    await delay(1500);
    
    state.connectionEstablished = true;
    
    logEvent('Connection established with Alice', 'success');
    showToast('Connection established!', 'success');
    
    // Show send credential button in HR panel
    showElement('sendCredentialBtn');
    
    // Keep wallet in connected state
    btn.textContent = '✓ Connected';
    
    showToast('HR can now send the credential', 'info');
});

document.getElementById('sendCredentialBtn').addEventListener('click', async function() {
    const btn = this;
    btn.disabled = true;
    btn.textContent = 'Sending Credential...';
    
    logEvent('Sending credential offer to Alice...', 'info');
    
    await delay(1500);
    
    // Update wallet to show credential offer
    document.getElementById('previewName').textContent = state.employeeData.name;
    document.getElementById('previewDivision').textContent = state.employeeData.division;
    document.getElementById('previewJobTitle').textContent = state.employeeData.jobTitle;
    
    setWalletState('walletCredentialOffer');
    
    logEvent('Credential offer received by Alice', 'success');
    showToast('Alice received credential offer', 'success');
    
    btn.textContent = '✓ Credential Sent';
    showStatus('issueStatus', '✓ Credential offer sent to Alice', 'success');
});

// ===========================
// Alice's Wallet - Accept/Reject Credential
// ===========================

document.getElementById('acceptCredentialBtn').addEventListener('click', async function() {
    const btn = this;
    btn.disabled = true;
    document.getElementById('rejectCredentialBtn').disabled = true;
    btn.textContent = 'Accepting...';
    
    logEvent('Alice accepting credential...', 'info');
    
    await delay(1500);
    
    state.credentialIssued = true;
    state.credentialId = generateId();
    state.employeeData.issuedDate = new Date().toLocaleDateString();
    
    // Update wallet to show stored credential
    document.getElementById('storedName').textContent = state.employeeData.name;
    document.getElementById('storedDivision').textContent = state.employeeData.division;
    document.getElementById('storedJobTitle').textContent = state.employeeData.jobTitle;
    document.getElementById('issuedDate').textContent = state.employeeData.issuedDate;
    
    setWalletState('walletHasCredential');
    
    logEvent('Credential stored in Alice\'s wallet', 'success');
    showToast('Credential successfully stored!', 'success');
    
    // Show revoke section in HR panel
    showElement('revokeSection');
    
    // Update verifier to ready state
    setVerifierState('verifierReady');
    logEvent('Intranet portal ready for verification', 'info');
    
    updateProgress(3);
});

document.getElementById('rejectCredentialBtn').addEventListener('click', async function() {
    logEvent('Alice rejected the credential offer', 'warning');
    showToast('Credential offer rejected', 'warning');
    
    setWalletState('walletConnected');
});

// ===========================
// Step 4: Proof Request & Verification
// ===========================

document.getElementById('requestProofBtn').addEventListener('click', async function() {
    const btn = this;
    btn.disabled = true;
    btn.textContent = 'Requesting Proof...';
    
    logEvent('Intranet requesting proof from Alice...', 'info');
    
    await delay(1500);
    
    state.proofRequested = true;
    
    // Show proof request in wallet
    setWalletState('walletProofRequest');
    
    // Update verifier to pending state
    setVerifierState('verifierPending');
    
    logEvent('Proof request sent to Alice', 'success');
    showToast('Alice received proof request', 'info');
});

document.getElementById('shareProofBtn').addEventListener('click', async function() {
    const btn = this;
    btn.disabled = true;
    document.getElementById('declineProofBtn').disabled = true;
    btn.textContent = 'Sharing Proof...';
    
    logEvent('Alice sharing proof presentation...', 'info');
    
    await delay(2000);
    
    if (state.credentialRevoked) {
        // Verification fails if credential is revoked
        logEvent('Verification failed: Credential has been revoked', 'error');
        showToast('Verification failed!', 'error');
        
        document.getElementById('verificationError').textContent = 
            'This credential has been revoked and is no longer valid.';
        
        setVerifierState('verifierFailed');
        setWalletState('walletRevoked');
        return;
    }
    
    state.proofShared = true;
    state.proofVerified = true;
    
    // Update verifier to success state
    document.getElementById('verifiedName').textContent = state.employeeData.name;
    document.getElementById('verifiedDivision').textContent = state.employeeData.division;
    
    setVerifierState('verifierSuccess');
    
    // Keep credential in wallet
    setWalletState('walletHasCredential');
    
    logEvent('Proof verification successful!', 'success');
    logEvent('Alice granted access to intranet', 'success');
    showToast('Verification successful! Access granted.', 'success');
    
    updateProgress(4);
});

document.getElementById('declineProofBtn').addEventListener('click', async function() {
    logEvent('Alice declined to share proof', 'warning');
    showToast('Proof request declined', 'warning');
    
    setWalletState('walletHasCredential');
    setVerifierState('verifierReady');
});

document.getElementById('retryVerificationBtn').addEventListener('click', function() {
    if (!state.credentialRevoked) {
        setVerifierState('verifierReady');
        setWalletState('walletHasCredential');
    } else {
        showToast('Cannot verify a revoked credential', 'error');
    }
});

// ===========================
// Revocation
// ===========================

document.getElementById('revokeBtn').addEventListener('click', async function() {
    if (!confirm('Are you sure you want to revoke Alice\'s credential? This action cannot be undone.')) {
        return;
    }
    
    const btn = this;
    btn.disabled = true;
    btn.textContent = 'Revoking...';
    
    logEvent('Revoking Alice\'s credential...', 'warning');
    
    await delay(1500);
    
    state.credentialRevoked = true;
    
    // Update wallet to show revoked state
    setWalletState('walletRevoked');
    
    logEvent('Credential revoked on ledger', 'warning');
    showToast('Credential has been revoked', 'warning');
    showStatus('revokeStatus', '✓ Credential revoked successfully', 'success');
    
    btn.textContent = '✓ Credential Revoked';
    
    // If verification happens now, it will fail
    if (state.proofVerified) {
        logEvent('Note: Future verification attempts will fail', 'info');
    }
});

// ===========================
// UI Controls
// ===========================

document.getElementById('resetBtn').addEventListener('click', function() {
    if (confirm('Are you sure you want to reset the demo? All progress will be lost.')) {
        location.reload();
    }
});

document.getElementById('helpBtn').addEventListener('click', function() {
    document.getElementById('helpModal').classList.remove('hidden');
});

document.getElementById('closeHelpBtn').addEventListener('click', function() {
    document.getElementById('helpModal').classList.add('hidden');
});

// Close modal when clicking outside
document.getElementById('helpModal').addEventListener('click', function(e) {
    if (e.target === this) {
        this.classList.add('hidden');
    }
});

document.getElementById('clearLogBtn').addEventListener('click', function() {
    const eventLog = document.getElementById('eventLog');
    eventLog.innerHTML = '';
    logEvent('Event log cleared', 'info');
});

// ===========================
// Keyboard Shortcuts
// ===========================

document.addEventListener('keydown', function(e) {
    // ESC to close modal
    if (e.key === 'Escape') {
        document.getElementById('helpModal').classList.add('hidden');
    }
    
    // Ctrl/Cmd + R to reset (with confirmation)
    if ((e.ctrlKey || e.metaKey) && e.key === 'r' && e.shiftKey) {
        e.preventDefault();
        document.getElementById('resetBtn').click();
    }
    
    // ? to show help
    if (e.key === '?' && !e.ctrlKey && !e.metaKey) {
        document.getElementById('helpBtn').click();
    }
});

// ===========================
// Auto-scroll on mobile
// ===========================

function setupResponsiveScrolling() {
    if (window.innerWidth < 768) {
        const observer = new MutationObserver(function(mutations) {
            mutations.forEach(function(mutation) {
                if (mutation.attributeName === 'class') {
                    const target = mutation.target;
                    if (!target.classList.contains('hidden')) {
                        setTimeout(() => {
                            target.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
                        }, 100);
                    }
                }
            });
        });
        
        document.querySelectorAll('.step-section').forEach(section => {
            observer.observe(section, { attributes: true });
        });
    }
}

// ===========================
// Demo Tour (Optional)
// ===========================

function startQuickTour() {
    // This could be expanded into a full guided tour
    showToast('Welcome! Click "Create Schema on Ledger" to begin.', 'info');
}

// ===========================
// Initialize
// ===========================

document.addEventListener('DOMContentLoaded', function() {
    logEvent('SSI-IAM Demo initialized', 'success');
    logEvent('Ready to begin credential issuance flow', 'info');
    
    setupResponsiveScrolling();
    
    // Show welcome message after short delay
    setTimeout(() => {
        showToast('Welcome to the SSI Demo! Click the ? button for help.', 'info');
    }, 1000);
    
    // Check if user wants a tour (could be stored in localStorage)
    const hasSeenDemo = localStorage.getItem('hasSeenSSIDemo');
    if (!hasSeenDemo) {
        setTimeout(() => {
            document.getElementById('helpBtn').click();
            localStorage.setItem('hasSeenSSIDemo', 'true');
        }, 2000);
    }
});

// ===========================
// Performance & Analytics (Optional)
// ===========================

// Track demo completion
window.addEventListener('beforeunload', function() {
    if (state.proofVerified) {
        // Could send analytics here
        console.log('Demo completed successfully!');
    }
});

// ===========================
// Export for debugging
// ===========================

if (typeof window !== 'undefined') {
    window.demoState = state;
    window.demoLedger = mockLedger;
    
    // Add console message
    console.log('%c🔐 SSI-IAM Demo', 'font-size: 20px; font-weight: bold; color: #3b82f6;');
    console.log('%cDebug mode enabled. Access state via window.demoState', 'color: #6b7280;');
}
