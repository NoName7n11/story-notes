// 2027 calendar math. Weeks start on Sunday. Only dates, weekdays and months: no events.
const YEAR = 2027;
const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const WEEKDAYS = ['S','M','T','W','T','F','S'];

// Returns the month as rows of 7 cells; empty cells are null. m is 0-based.
function monthGrid(m, y = YEAR) {
  const first = new Date(y, m, 1).getDay();      // 0 = Sunday
  const days = new Date(y, m + 1, 0).getDate();
  const cells = Array(first).fill(null);
  for (let d = 1; d <= days; d++) cells.push(d);
  while (cells.length % 7) cells.push(null);
  const rows = [];
  for (let i = 0; i < cells.length; i += 7) rows.push(cells.slice(i, i + 7));
  return rows;
}

// self-check against known 2027 dates
console.assert(new Date(2027, 0, 1).getDay() === 5, '1 Jan 2027 is a Friday');
console.assert(new Date(2027, 11, 24).getDay() === 5, '24 Dec 2027 is a Friday');
console.assert(monthGrid(5)[0].indexOf(1) === 2, '1 Jun 2027 is a Tuesday');
console.assert(monthGrid(1).flat().filter(Boolean).length === 28, 'Feb 2027 has 28 days');
