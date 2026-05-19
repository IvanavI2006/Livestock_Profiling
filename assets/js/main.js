function updateTime() {
  const now = new Date();
  const date = now.toLocaleDateString('en-US', { month: 'numeric', day: 'numeric', year: '2-digit', weekday: 'short' });
  const time = now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
  const el = document.getElementById('dt');
  if (el) el.innerHTML = date + '<br>' + time;
}
updateTime();
setInterval(updateTime, 1000);
