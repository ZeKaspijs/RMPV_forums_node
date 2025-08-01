async function loadApp() {
    await import('./app.js'); // Loads app.js from CommonJS to Module (This is required to work in cpanel)
}
loadApp();