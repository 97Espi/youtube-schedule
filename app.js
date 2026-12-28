// Shows videos.json, which the YouTube Release Planner app writes ("Publish to website").
const at = id => document.getElementById(id);
const waiting = ['To Edit', 'Editing', 'Ready to Upload', 'Uploaded']; // their titles are gray
const date = new Intl.DateTimeFormat('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
const time = new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit' });
const show = moment => `${date.format(moment)}, ${time.format(moment)}`;

function zoneName() {
  const id = Intl.DateTimeFormat().resolvedOptions().timeZone;
  try {
    const name = new Intl.DateTimeFormat('en-US', { timeZoneName: 'longGeneric' }).formatToParts(new Date()).find(p => p.type === 'timeZoneName').value;
    return id && !name.startsWith('GMT') ? `${name} (${id.replaceAll('_', ' ')})` : name;
  } catch { return id; } // an older browser
}

function cell(name, ...content) {
  const td = document.createElement('td');
  td.className = name;
  td.setAttribute('role', 'cell');
  td.append(...content); // text, never HTML
  return td;
}

function row(video) {
  const moment = new Date(video.publishAt);
  // Between two updates of the list, YouTube makes a scheduled video public by itself.
  const status = video.status === 'Scheduled' && moment <= new Date() ? 'Public' : video.status;
  const tr = document.createElement('tr');
  tr.setAttribute('role', 'row');
  tr.className = status.toLowerCase().replaceAll(' ', '-') + (waiting.includes(status) ? ' waiting' : '');
  const dot = document.createElement('span');
  dot.className = 'dot';
  let title = video.title || 'Title to be announced';
  if (video.url?.startsWith('https://youtu.be/')) {
    const link = document.createElement('a');
    link.href = video.url;
    link.textContent = title;
    title = link;
  }
  const when = document.createElement('time');
  when.dateTime = video.publishAt;
  when.textContent = show(moment);
  tr.append(cell('number', video.number), cell('status', dot, status), cell('title', title), cell('when', when));
  return tr;
}

at('about-open').addEventListener('click', () => at('about').showModal());

try {
  const answer = await fetch('videos.json', { cache: 'no-cache' });
  if (!answer.ok) throw new Error(answer.status);
  const list = await answer.json();
  if (list.videos.length === 0) at('message').textContent = 'The schedule is coming soon. Until then, visit my YouTube channel.';
  else {
    at('rows').append(...list.videos.map(row));
    at('zone').textContent = `Times are in your time zone: ${zoneName()}.`;
    at('updated').textContent = `List updated ${show(new Date(list.updated))}.`;
    at('message').hidden = true;
    at('list').hidden = false;
  }
} catch {
  at('message').textContent = 'The schedule could not be loaded. Please reload the page, or visit my YouTube channel.';
}
