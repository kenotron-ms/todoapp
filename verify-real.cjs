const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();

  console.log('1. Loading page http://localhost:5173...');
  await page.goto('http://localhost:5173');
  await page.waitForLoadState('networkidle');

  console.log('2. Checking for "Todo App" heading...');
  const heading = await page.locator('h1').textContent();
  console.log(`   Found heading: "${heading}"`);
  if (heading !== 'Todo App') {
    throw new Error(`Expected "Todo App", got "${heading}"`);
  }

  console.log('3. Checking for input field with placeholder...');
  const input = page.locator('input[type="text"]');
  const placeholder = await input.getAttribute('placeholder');
  console.log(`   Placeholder: "${placeholder}"`);
  if (placeholder !== 'What needs to be done?') {
    throw new Error(`Expected "What needs to be done?", got "${placeholder}"`);
  }

  console.log('4. Checking for empty state message...');
  const emptyState = await page.locator('p').first().textContent();
  console.log(`   Empty state: "${emptyState}"`);
  if (emptyState !== 'No todos yet. Add one above!') {
    throw new Error(`Expected empty state message, got "${emptyState}"`);
  }

  console.log('5. Adding first todo "Buy milk"...');
  await input.fill('Buy milk');
  await page.locator('button[type="submit"]').click();
  await page.waitForTimeout(100);

  console.log('6. Verifying first todo appears...');
  const firstTodo = await page.locator('li span').first().textContent();
  console.log(`   First todo text: "${firstTodo}"`);
  if (firstTodo !== 'Buy milk') {
    throw new Error(`Expected "Buy milk", got "${firstTodo}"`);
  }

  console.log('7. Checking checkbox (toggle complete)...');
  await page.locator('input[type="checkbox"]').first().check();
  await page.waitForTimeout(100);
  const isChecked = await page.locator('input[type="checkbox"]').first().isChecked();
  console.log(`   Checkbox checked: ${isChecked}`);
  if (!isChecked) {
    throw new Error('Checkbox should be checked');
  }

  console.log('8. Unchecking checkbox...');
  await page.locator('input[type="checkbox"]').first().uncheck();
  await page.waitForTimeout(100);
  const isUnchecked = !(await page.locator('input[type="checkbox"]').first().isChecked());
  console.log(`   Checkbox unchecked: ${isUnchecked}`);
  if (!isUnchecked) {
    throw new Error('Checkbox should be unchecked');
  }

  console.log('9. Adding second todo "Walk dog"...');
  await input.fill('Walk dog');
  await page.locator('button[type="submit"]').click();
  await page.waitForTimeout(100);

  console.log('10. Counting todos...');
  const todoCount = await page.locator('li').count();
  console.log(`    Total todos: ${todoCount}`);
  if (todoCount !== 2) {
    throw new Error(`Expected 2 todos, got ${todoCount}`);
  }

  console.log('11. Deleting first todo...');
  await page.locator('button').filter({ hasText: 'Delete' }).first().click();
  await page.waitForTimeout(100);

  console.log('12. Verifying only "Walk dog" remains...');
  const remainingTodo = await page.locator('li span').first().textContent();
  console.log(`    Remaining todo: "${remainingTodo}"`);
  if (remainingTodo !== 'Walk dog') {
    throw new Error(`Expected "Walk dog", got "${remainingTodo}"`);
  }

  console.log('13. Checking localStorage...');
  const localStorageData = await page.evaluate(() => {
    return localStorage.getItem('todos');
  });
  console.log(`    localStorage data: ${localStorageData}`);
  const todos = JSON.parse(localStorageData);
  if (todos.length !== 1 || todos[0].text !== 'Walk dog') {
    throw new Error('localStorage data incorrect');
  }

  console.log('14. Refreshing page to test persistence...');
  await page.reload();
  await page.waitForLoadState('networkidle');

  console.log('15. Verifying "Walk dog" still exists after reload...');
  const persistedTodo = await page.locator('li span').first().textContent();
  console.log(`    Persisted todo: "${persistedTodo}"`);
  if (persistedTodo !== 'Walk dog') {
    throw new Error(`Expected "Walk dog" after reload, got "${persistedTodo}"`);
  }

  console.log('\n✅ All verification steps completed successfully!');

  await browser.close();
})();
