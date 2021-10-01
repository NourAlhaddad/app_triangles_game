import { test, expect } from '@playwright/test';

const BASE_URL = 'http://localhost:5500'; // your local server

test.describe('Triangles Game E2E', () => {

  test('initial state: players and scores', async ({ page }) => {
    await page.goto(BASE_URL);

    // Fill player names and start game
    await page.fill('#p1-name', 'Alice');
    await page.fill('#p2-name', 'Bob');
    await page.click('#start');

    // Check UI elements
    const p1Score = await page.textContent('#p1-score');
    const p2Score = await page.textContent('#p2-score');
    expect(p1Score).toBe('0');
    expect(p2Score).toBe('0');

    const status = await page.textContent('#status');
    expect(status).toContain('Alice');
  });

  test('draw a line between two dots', async ({ page }) => {
    await page.goto(BASE_URL);
    await page.fill('#p1-name', 'Alice');
    await page.fill('#p2-name', 'Bob');
    await page.click('#start');

    const canvas = await page.$('#gameCanvas');
    await canvas.click(60, 60);  // first dot
    await canvas.click(160, 60); // second dot

    const lines = await page.evaluate(() => window.lines);
    expect(lines.length).toBe(1);
  });

  test('prevent drawing line over existing line', async ({ page }) => {
    await page.goto(BASE_URL);
    await page.fill('#p1-name', 'Alice');
    await page.fill('#p2-name', 'Bob');
    await page.click('#start');

    const canvas = await page.$('#gameCanvas');
    await canvas.click(60, 60);
    await canvas.click(160, 60);

    // Attempt to draw same line again
    await canvas.click(60, 60);
    await canvas.click(160, 60);

    const lines = await page.evaluate(() => window.lines);
    expect(lines.length).toBe(1); // still only 1 line
  });

  test('prevent lines from crossing', async ({ page }) => {
    await page.goto(BASE_URL);
    await page.fill('#p1-name', 'Alice');
    await page.fill('#p2-name', 'Bob');
    await page.click('#start');

    const canvas = await page.$('#gameCanvas');

    // Draw first line
    await canvas.click(60, 60);
    await canvas.click(160, 60);

    // Draw vertical line that would cross
    await canvas.click(110, 30);
    await canvas.click(110, 90);

    const lines = await page.evaluate(() => window.lines);
    expect(lines.length).toBe(1); // crossing line not allowed
  });

  test('player turn switches correctly', async ({ page }) => {
    await page.goto(BASE_URL);
    await page.fill('#p1-name', 'Alice');
    await page.fill('#p2-name', 'Bob');
    await page.click('#start');

    const canvas = await page.$('#gameCanvas');

    // Alice draws a line
    await canvas.click(60, 60);
    await canvas.click(160, 60);

    let status = await page.textContent('#status');
    expect(status).toContain('Bob'); // turn switched to Bob

    // Bob draws a line
    await canvas.click(60, 120);
    await canvas.click(160, 120);

    status = await page.textContent('#status');
    expect(status).toContain('Alice'); // back to Alice
  });

  test('player keeps turn after completing a triangle', async ({ page }) => {
    await page.goto(BASE_URL);
    await page.fill('#p1-name', 'Alice');
    await page.fill('#p2-name', 'Bob');
    await page.click('#start');

    const canvas = await page.$('#gameCanvas');

    // Draw a triangle for Alice
    await canvas.click(60, 60);
    await canvas.click(160, 60);
    await canvas.click(160, 120);
    await canvas.click(60, 60);
    await canvas.click(160, 120);

    const status = await page.textContent('#status');
    expect(status).toContain('Alice'); // still Alice's turn

    const score = await page.textContent('#p1-score');
    expect(score).toBe('1'); // score incremented
  });

  test('game over detection and winner announcement', async ({ page }) => {
    await page.goto(BASE_URL);
    await page.fill('#p1-name', 'Alice');
    await page.fill('#p2-name', 'Bob');
    await page.click('#start');

    // Simulate a full game (mock lines to fill all possible moves)
    await page.evaluate(() => {
      window.lines = []; 
      window.triangles = [];
      window.scores = {1: 3, 2: 2};
      window.currentPlayer = 1;
      window.checkGameOver = () => true;
    });

    await page.evaluate(() => window.checkGameOver());

    const status = await page.textContent('#status');
    expect(status).toContain('Alice wins'); // winner announcement
  });

  test('hint button highlights a potential move', async ({ page }) => {
    await page.goto(BASE_URL);
    await page.fill('#p1-name', 'Alice');
    await page.fill('#p2-name', 'Bob');
    await page.click('#start');

    await page.click('#hint');

    const hintLine = await page.evaluate(() => window.hintLine);
    expect(hintLine).not.toBeNull();
    expect(hintLine.start).toBeDefined();
    expect(hintLine.end).toBeDefined();
  });

  test('cannot select more than two dots at once', async ({ page }) => {
    await page.goto(BASE_URL);
    await page.fill('#p1-name', 'Alice');
    await page.fill('#p2-name', 'Bob');
    await page.click('#start');

    const canvas = await page.$('#gameCanvas');
    await canvas.click(60, 60);
    await canvas.click(160, 60);
    await canvas.click(60, 120); // third dot

    const selectedDots = await page.evaluate(() => window.selectedDots.length);
    expect(selectedDots).toBe(2); // only 2 dots allowed
  });

});
