/* Set DEBUG_ENABLED to false in game.js to disable this menu. */
(() => {
    if (!DEBUG_ENABLED) return;
    const panel = document.createElement('aside');
    panel.id = 'debug-panel';
    panel.hidden = true;
    panel.setAttribute('aria-label', '動作確認メニュー');
    panel.innerHTML = `<header><strong>動作確認メニュー</strong><button type="button" data-command="close">閉じる</button></header>
        <p id="debug-status" role="status">F2で開閉</p>
        <div class="debug-grid">
        <button type="button" data-command="win">現在のステージを勝利扱いにする</button>
        <button type="button" data-command="final">最終ステージクリアとして進む</button>
        <button type="button" data-command="lose">敗北扱いにする</button>
        <button type="button" data-command="invincible" aria-pressed="false">無敵モード OFF</button>
        </div>`;
    gameScreen.appendChild(panel);
    const indicator = document.createElement('div');
    indicator.id = 'test-indicators';
    indicator.hidden = true;
    indicator.setAttribute('aria-live', 'polite');
    gameScreen.appendChild(indicator);
    let pausedByMenu = false;
    window.updateTestIndicators = () => {
        indicator.textContent = [testRun ? 'テストプレイ' : '', testInvincible ? '無敵 ON' : ''].filter(Boolean).join(' / ');
        indicator.hidden = !testRun && !testInvincible;
        const button = panel.querySelector('[data-command="invincible"]');
        button.textContent = `無敵モード ${testInvincible ? 'ON' : 'OFF'}`;
        button.setAttribute('aria-pressed', String(testInvincible));
    };
    function closeMenu() {
        if (panel.hidden) return;
        panel.hidden = true;
        if (pausedByMenu) closePause();
        pausedByMenu = false;
    }
    window.debugMenuClosed = closeMenu;
    function openMenu() {
        if (matchState.finished || screenTransitioning || !startLabel.hidden || !titleScreen.hidden) return;
        pausedByMenu = !gamePaused;
        if (pausedByMenu) {
            openPause();
            if (!gamePaused) { pausedByMenu = false; return; }
            pauseScreen.hidden = true;
        }
        panel.hidden = false;
        document.getElementById('debug-status').textContent = pausedByMenu ? '操作を選択してください。' : '一時停止中です。終了操作は再開後に使えます。';
        window.updateTestIndicators();
    }
    for (const type of ['pointerdown', 'pointerup', 'mousedown', 'mouseup', 'wheel', 'contextmenu', 'keydown', 'keyup']) {
        panel.addEventListener(type, event => event.stopPropagation());
    }
    panel.addEventListener('click', event => {
        event.stopPropagation();
        const command = event.target.closest('[data-command]')?.dataset.command;
        if (!command) return;
        if (command === 'close') { closeMenu(); return; }
        if (matchState.finished || screenTransitioning) return;
        if (command === 'invincible') {
            markTestRun();
            testInvincible = !testInvincible;
            window.updateTestIndicators();
            return;
        }
        if (!pausedByMenu) {
            document.getElementById('debug-status').textContent = '先に通常の一時停止を解除してください。';
            return;
        }
        if (command === 'final' && gameMode !== 'cpu') {
            document.getElementById('debug-status').textContent = '最終ステージクリアはCPU戦で使えます。';
            return;
        }
        markTestRun();
        closeMenu();
        if (command === 'final') {
            for (let i = 0; i < stages.length - 1; i++) {
                if (!runScore.stages[i]?.victory) runScore.stages[i] = calculateStageScore('player', 0, 0, 0);
            }
            runScore.eligible = true;
            configureStage(stages.length - 1);
        }
        finishMatch(command === 'lose' ? 'cpu' : 'player', 'debug');
    });
    window.addEventListener('keydown', event => {
        if (event.code !== 'F2' || event.repeat || event.target.closest?.('input, textarea, [contenteditable="true"]')) return;
        event.preventDefault();
        event.stopImmediatePropagation();
        if (panel.hidden) openMenu(); else closeMenu();
    }, true);
})();
