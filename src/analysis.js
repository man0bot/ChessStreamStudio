import { FakeSocket } from './fakeSocket.js';

window.WebSocket = class extends FakeSocket {
    constructor(url) {
        super(url);
        window.activeSocket = this;
        console.log('🔌 FakeSocket (analysis):', url);
    }
};

fetch('/analyse-blob.json').then(r => r.json()).then(analyseBlob => {
    document.getElementById('page-init-data').innerHTML = JSON.stringify(analyseBlob);
    console.log('✅ Analysis blob loaded. Booting analyse.user...');
    window.site.load.then(() => {
        window.site.asset.loadEsmPage('analyse.user').catch(e => {
            console.error('❌ analyse.user failed:', e);
        });
    });
}).catch(e => console.error('❌ Load failed:', e));
