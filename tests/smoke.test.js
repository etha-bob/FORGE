const { chromium } = require('playwright');
const fs = require('node:fs');
const path = require('node:path');

(async () => {
  const browser = await chromium.launch({ headless: true, executablePath: process.env.FORGE_BROWSER || undefined });
  const page = await browser.newPage({ viewport: { width: 430, height: 932 }, deviceScaleFactor: 2 });
  const errors = [];
  let backup = null;
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  await page.goto(process.env.FORGE_URL || 'http://127.0.0.1:4173/', { waitUntil: 'networkidle' });

  if (process.env.FORGE_BACKUP) {
    backup = JSON.parse(fs.readFileSync(process.env.FORGE_BACKUP, 'utf8'));
    await page.evaluate(history => localStorage.setItem('forge_history_v1', JSON.stringify(history)), backup.history);
    await page.reload({ waitUntil: 'networkidle' });
    if (await page.locator('#stTotal').textContent() !== String(backup.history.length)) throw new Error('backup history did not render');
  }

  await page.screenshot({ path: path.join(__dirname, 'home-smoke.png'), fullPage: true });
  await page.locator('#toProgram').click();
  await page.locator('#lockCapability').waitFor({ state: 'visible' });
  await page.locator('#routineEditorPanel summary').click();
  const upperBPress = page.locator('[data-routine-day="upperB"][data-routine-index="0"]');
  await upperBPress.selectOption('flat-db-bench');
  if (await page.evaluate(() => PLAN.find(day => day.key === 'upperB').exercises[0].id) !== 'flat-db-bench') {
    throw new Error('routine substitution did not apply');
  }
  page.once('dialog', dialog => dialog.accept());
  await page.locator('#routineReset').click();
  if (await page.evaluate(() => PLAN.find(day => day.key === 'upperB').exercises[0].id) !== 'incline-db-press') {
    throw new Error('routine reset did not restore defaults');
  }
  await page.locator('[data-close="program"]').last().click();
  await page.locator('#nextBtn').click();
  await page.waitForTimeout(400);
  await page.screenshot({ path: path.join(__dirname, 'workout-smoke.png') });
  await page.locator('#howBtn').click();
  await page.locator('.pose img').first().waitFor({ state: 'visible' });
  await page.screenshot({ path: path.join(__dirname, 'guide-smoke.png') });
  await page.locator('[data-close="guide"]').last().click();
  await page.evaluate(() => { const settings=LS.get(K_SETTINGS,{}); settings.lockTimer=true; LS.set(K_SETTINGS,settings); });
  await page.locator('#rirToggle').click();
  await page.locator('[data-rir="0"]').selectOption('2');
  await page.locator('#sessionNotePanel summary').click();
  await page.locator('#sessionNotes').fill('Smoke-test session note');
  const optionalTracking = await page.evaluate(() => ({ rir: session.exercises[0].sets[0].rir, notes: session.notes, remembered: LS.get(K_SETTINGS,{}).trackRir }));
  if (optionalTracking.rir !== 2 || optionalTracking.notes !== 'Smoke-test session note' || !optionalTracking.remembered) {
    throw new Error('optional RIR or session notes did not persist');
  }
  await page.locator('[data-chk="0"]').click();
  await page.waitForTimeout(400);
  if (!(await page.locator('#tLockState').textContent()).includes('active')) throw new Error('lock-screen timer did not activate');
  const nextSet = await page.evaluate(() => ({
    text: document.getElementById('tNext').textContent,
    exercise: session.exercises[0].name,
    reps: session.exercises[0].sets[1].reps
  }));
  if (!nextSet.text.includes(nextSet.exercise) || !nextSet.text.includes('Set 2') || !nextSet.text.includes(String(nextSet.reps))) {
    throw new Error('rest timer did not show the upcoming set prescription');
  }
  await page.screenshot({ path: path.join(__dirname, 'timer-smoke.png') });
  await page.locator('#tSkip').click();

  await page.evaluate(() => openData());
  await page.locator('#btnCoachWeekly').waitFor({ state: 'visible' });
  const coachShape = await page.evaluate(() => {
    const report = coachReport('weekly');
    return {
      schemaVersion: report.schemaVersion,
      reportType: report.reportType,
      hasProgram: report.currentProgram.routines.length > 0,
      hasQualityWarnings: report.dataQuality.warnings.length > 0,
      hasMarkdown: report.readableSummaryMarkdown.startsWith('# FORGE Coach Report')
    };
  });
  if (coachShape.schemaVersion !== '1.0' || coachShape.reportType !== 'weekly_coach_report' ||
      !coachShape.hasProgram || !coachShape.hasQualityWarnings || !coachShape.hasMarkdown) {
    throw new Error('coach report did not expose the expected schema');
  }
  await page.locator('[data-close="data"]').last().click();

  if (process.env.FORGE_BACKUP) {
    await page.evaluate(() => startSession('upperA'));
    for (let i = 0; i < 3; i += 1) await page.locator('#navNext').click();
    if (!(await page.locator('.lasttime .lh').textContent()).includes('Last Upper A')) throw new Error('A-day context label missing');
    if (await page.locator('#r0').inputValue() !== '9') throw new Error('Upper A incline history was not used');
    await page.evaluate(() => startSession('upperB'));
    if (!(await page.locator('.lasttime .lh').textContent()).includes('Last Upper B')) throw new Error('B-day context label missing');
    if (await page.locator('#r0').inputValue() !== '10') throw new Error('Upper B incline history was not used');

    await page.evaluate(() => { pauseSessionClock(); go('home'); renderHome(); });
    await page.locator('#toData').click();
    page.once('dialog', dialog => dialog.accept());
    await page.locator('#fileInput').setInputFiles(process.env.FORGE_BACKUP);
    await page.locator('#toast.show').waitFor();
    if (await page.locator('#stTotal').textContent() !== String(backup.history.length)) throw new Error('merge import duplicated or lost history');
  }

  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.context().setOffline(true);
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.locator('#home').waitFor();
  await page.context().setOffline(false);

  if (errors.length) throw new Error(`browser errors: ${errors.join(' | ')}`);
  console.log('FORGE mobile smoke test passed');
  await browser.close();
})().catch(error => { console.error(error); process.exitCode = 1; });
